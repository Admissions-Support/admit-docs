// Repro (throwaway, not part of the demo): staff sign-up through an invite into a role holding a
// permission with no Cognito group on dev. Prints what was left behind and one verdict line.
//
// GREEN: the sign-up worked and the account can be signed in, or it failed and left nothing
//        behind (no login, no user record, invite still pending and usable again).
// RED:   anything in between.
//
// Cleans up its own login, user record, invite and role (all in the demo council) every run.
//
//   node demo/.repro-signup.mjs [permission]     default permission: messaging
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DEMO_ADMIN } from './config.mjs';
import { api, ApiError } from './lib/api.mjs';
import { attribute, deleteLogin, groupsOf, listUsers, signIn, staffUsername } from './lib/cognito.mjs';
import { ObjectId, withDevDatabase } from './lib/mongo.mjs';

const permission = process.argv[2] ?? 'messaging';
const { organisationId } = JSON.parse(readFileSync(new URL('./.seed-state.json', import.meta.url)));
const ROLE = 'Repro: sign-up with a missing group';
const email = `e2e+demo-repro-signup-${Date.now()}@e2e.admit.app`;
const password = `Rp-${randomBytes(9).toString('base64url')}a1!`;

const { accessToken } = await signIn({
  kind: 'staff',
  username: staffUsername(organisationId, DEMO_ADMIN.email),
  vaultItem: DEMO_ADMIN.vaultItem,
  email: DEMO_ADMIN.email,
});
const admin = api(accessToken);
const short = (e) => (e instanceof ApiError ? `${e.status} ${e.body?.code ?? ''} ${String(e.body?.message ?? '').slice(0, 90)}` : e.message);

async function cleanUp(db) {
  for (const u of await listUsers(`email = "${email}"`)) await deleteLogin(u.Username);
  const orgId = new ObjectId(organisationId);
  const byOrg = { $or: [{ organisationId: orgId }, { organisationId }] };
  await db.collection('users').deleteMany({ email, ...byOrg });
  await db.collection('invitations').deleteMany({ email, ...byOrg });
  await db.collection('organisations').updateOne({ _id: orgId }, { $pull: { userGroups: { name: ROLE } } });
}

await withDevDatabase(async (db) => {
  await cleanUp(db); // a role left by an earlier run that stopped half-way
  try {
    const org = await admin.post('/organisations/user-groups', { name: ROLE, permissions: [permission] });
    const roleId = String(org.userGroups.find((g) => g.name === ROLE).id);
    const invitation = await admin.post('/invitations', { firstName: 'Repro', lastName: 'Signup', email, roleId, assignedLocationIds: [] });
    const invitationCode = String(invitation.id ?? invitation._id);

    let signUp = 'ok';
    try {
      await api().post('/auth/sign-up', { invitationCode, password });
    } catch (e) {
      signUp = short(e);
    }

    const logins = await listUsers(`email = "${email}"`);
    const login = logins[0];
    const dbUser = await db.collection('users').findOne({ email });
    const invite = await db.collection('invitations').findOne({ _id: new ObjectId(invitationCode) });
    let retry = 'not tried';
    if (signUp !== 'ok') {
      try {
        await api().post('/auth/sign-up', { invitationCode, password });
        retry = 'ok';
      } catch (e) {
        retry = short(e);
      }
    }

    console.log(`permission:          ${permission}`);
    console.log(`sign-up:             ${signUp}`);
    console.log(`logins in Cognito:   ${logins.length}${login ? ` (status ${login.UserStatus}, preferred_username ${attribute(login, 'preferred_username') ?? 'MISSING'}, groups [${(await groupsOf(login.Username)).join(', ')}])` : ''}`);
    console.log(`user record:         ${dbUser ? 'exists' : 'none'}`);
    console.log(`invite status:       ${invite?.status}`);
    console.log(`retry sign-up:       ${retry}`);

    const clean = signUp === 'ok'
      ? Boolean(login && attribute(login, 'preferred_username'))
      : logins.length === 0 && !dbUser && invite?.status === 'Pending';
    console.log(clean ? 'GREEN' : 'RED: half-made account');
    process.exitCode = clean ? 0 : 1;
  } finally {
    await cleanUp(db);
  }
});
