// Signing in the way Admit's web app does (Cognito SRP, then the authenticator code), so the
// scripts call the API with the same tokens a person's browser would hold.
import cognito from 'amazon-cognito-identity-js';
import {
  AdminAddUserToGroupCommand,
  AdminDeleteUserCommand,
  AdminListGroupsForUserCommand,
  CognitoIdentityProviderClient,
  ListUsersCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import { DEV } from '../config.mjs';
import { setVaultTotp, ssm, vaultCode, vaultField } from './secrets.mjs';

const { AuthenticationDetails, CognitoUser, CognitoUserPool } = cognito;

/** Staff sign in as `<organisationId>:<email>`; parents as their email (one login for every council) */
export function staffUsername(organisationId, email) {
  return `${organisationId}:${email.trim().toLowerCase()}`;
}

async function pool(kind) {
  const clientId = await ssm(kind === 'staff' ? DEV.ssm.staffClientId : DEV.ssm.parentClientId);
  return new CognitoUserPool({ UserPoolId: DEV.userPoolId, ClientId: clientId });
}

/**
 * Signs in with the password (and authenticator code) from the vault item. A user without
 * two-factor yet gets an authenticator set up, as the app's first sign-in does, and its secret
 * goes on the vault item. Returns the session's access token.
 */
export async function signIn(options) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await signInOnce(options);
    } catch (err) {
      // Cognito takes each authenticator code once: a second sign-in in the same 30 seconds
      // has to wait for the next code
      if (err?.code !== 'ExpiredCodeException' || attempt > 2) throw err;
      const wait = 31 - (Math.floor(Date.now() / 1000) % 30);
      await new Promise((r) => setTimeout(r, wait * 1000));
    }
  }
}

async function signInOnce({ kind, username, vaultItem, email }) {
  const user = new CognitoUser({ Username: username, Pool: await pool(kind) });
  const details = new AuthenticationDetails({ Username: username, Password: vaultField(vaultItem, 'password') });

  const session = await new Promise((resolve, reject) => {
    user.authenticateUser(details, {
      onSuccess: resolve,
      onFailure: reject,
      totpRequired() {
        user.sendMFACode(vaultCode(vaultItem), { onSuccess: resolve, onFailure: reject }, 'SOFTWARE_TOKEN_MFA');
      },
      mfaRequired() {
        reject(new Error(`${username} asks for an SMS code: give it an authenticator app instead`));
      },
      selectMFAType() {
        user.sendMFASelectionAnswer('SOFTWARE_TOKEN_MFA', this);
      },
      mfaSetup() {
        reject(new Error(`${username}: the pool asks for two-factor setup during sign-in, which these scripts don't handle`));
      },
      newPasswordRequired() {
        reject(new Error(`${username} must choose a new password first`));
      },
    });
  });

  // Admit refuses every signed-in request from an account without two-factor, parents' too
  if (!(await hasTotp(user))) await setUpTotp(user, { vaultItem, email });
  return { user, accessToken: session.getAccessToken().getJwtToken() };
}

function hasTotp(user) {
  return new Promise((resolve, reject) =>
    user.getUserData((err, data) => (err ? reject(err) : resolve((data.UserMFASettingList ?? []).includes('SOFTWARE_TOKEN_MFA')))),
  );
}

/** Staff must have two-factor before Admit lets them in: the app's setUpTOTP, verify, prefer */
async function setUpTotp(user, { vaultItem, email }) {
  const secret = await new Promise((resolve, reject) =>
    user.associateSoftwareToken({ associateSecretCode: resolve, onFailure: reject }),
  );
  setVaultTotp(vaultItem, { email, secret });
  await new Promise((resolve, reject) =>
    user.verifySoftwareToken(vaultCode(vaultItem), 'Authenticator', { onSuccess: resolve, onFailure: reject }),
  );
  await new Promise((resolve, reject) =>
    user.setUserMfaPreference(null, { PreferredMfa: true, Enabled: true }, (err) => (err ? reject(err) : resolve())),
  );
}

const admin = new CognitoIdentityProviderClient({ region: DEV.region });

/** Every login in the pool whose attribute starts with the value (paged through) */
export async function listUsers(filter) {
  const users = [];
  let PaginationToken;
  do {
    const page = await admin.send(new ListUsersCommand({ UserPoolId: DEV.userPoolId, Filter: filter, PaginationToken }));
    users.push(...page.Users);
    PaginationToken = page.PaginationToken;
  } while (PaginationToken);
  return users;
}

export async function deleteLogin(username) {
  await admin.send(new AdminDeleteUserCommand({ UserPoolId: DEV.userPoolId, Username: username }));
}

export function attribute(user, name) {
  return user.Attributes?.find((a) => a.Name === name)?.Value;
}

/** The permission groups a login is in (Admit checks permissions against these) */
export async function groupsOf(username) {
  const names = [];
  let NextToken;
  do {
    const page = await admin.send(new AdminListGroupsForUserCommand({ UserPoolId: DEV.userPoolId, Username: username, Limit: 60, NextToken }));
    names.push(...page.Groups.map((g) => g.GroupName));
    NextToken = page.NextToken;
  } while (NextToken);
  return names;
}

export async function addToGroup(username, groupName) {
  await admin.send(new AdminAddUserToGroupCommand({ UserPoolId: DEV.userPoolId, Username: username, GroupName: groupName }));
}
