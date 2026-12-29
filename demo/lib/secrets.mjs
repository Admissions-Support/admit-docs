// Sign-ins come from the E2E 1Password vault, dev settings from AWS Parameter Store.
// Secrets stay in memory: nothing here prints them or writes them to disk.
import { execFileSync } from 'node:child_process';
import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';
import { DEV, VAULT } from '../config.mjs';

let opEnv;
function opEnvironment() {
  if (opEnv) return opEnv;
  let token = process.env.OP_SERVICE_ACCOUNT_TOKEN;
  if (!token && process.platform === 'darwin') {
    // The service account's token, kept in the macOS keychain (see the vault's notes)
    token = execFileSync('security', ['find-generic-password', '-s', 'op-service-account-admit-e2e', '-w'], {
      encoding: 'utf8',
    }).trim();
  }
  if (!token) throw new Error('Set OP_SERVICE_ACCOUNT_TOKEN to the "Admit E2E (dev)" service account token');
  // `op` can freeze reading the 1Password app's settings, and a service account needs none of them
  opEnv = { ...process.env, OP_SERVICE_ACCOUNT_TOKEN: token, OP_LOAD_DESKTOP_APP_SETTINGS: 'false' };
  return opEnv;
}

function op(args) {
  return execFileSync('op', args, { encoding: 'utf8', env: opEnvironment(), stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

export function vaultField(item, label) {
  return op(['item', 'get', item, '--vault', VAULT, '--fields', `label=${label}`, '--reveal']);
}

/** The current two-factor code for an item that has a one-time password */
export function vaultCode(item) {
  return op(['item', 'get', item, '--vault', VAULT, '--otp']);
}

export function vaultItemExists(item) {
  try {
    op(['item', 'get', item, '--vault', VAULT, '--fields', 'label=username']);
    return true;
  } catch {
    return false;
  }
}

/** Makes a login item with a generated password, unless it exists. Returns the password. */
export function ensureVaultLogin(item, { username, url, notes }) {
  if (!vaultItemExists(item)) {
    op([
      'item', 'create', '--category', 'login', '--vault', VAULT, '--title', item,
      ...(url ? ['--url', url] : []),
      '--generate-password=24,letters,digits,symbols',
      `username=${username}`,
      ...(notes ? [`notesPlain=${notes}`] : []),
    ]);
  }
  return vaultField(item, 'password');
}

/** Stores an authenticator secret on the item, so `vaultCode` gives its codes */
export function setVaultTotp(item, { email, secret }) {
  const uri = `otpauth://totp/Admit.app:${encodeURIComponent(email)}?secret=${secret}&issuer=Admit.app`;
  op(['item', 'edit', item, '--vault', VAULT, `one-time password[otp]=${uri}`]);
}

export function deleteVaultItem(item) {
  if (vaultItemExists(item)) op(['item', 'delete', item, '--vault', VAULT]);
}

const ssmClient = new SSMClient({ region: DEV.region });
const ssmCache = new Map();

export async function ssm(name) {
  if (!ssmCache.has(name)) {
    const out = await ssmClient.send(new GetParameterCommand({ Name: name, WithDecryption: true }));
    ssmCache.set(name, out.Parameter.Value);
  }
  return ssmCache.get(name);
}
