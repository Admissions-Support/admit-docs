// The demo council the Knowledge Base screenshots come from. Everything the demo scripts touch
// is named here, so a reset can never reach another organisation's data.

export const DEMO = Object.freeze({
  /** Shown in Admit as the council's name, beside the Admit logo */
  name: 'Admit',
  /** The organisation's subdomain on dev. Staff: dashboard-demo-dev; parents: demo-dev */
  subdomain: 'demo-dev',
  localAuthority: 'Admit',
  brandColour: '#116951',
  darkBrandColour: '#7EB58D',
  /** Mail to the council itself lands in the E2E test mailbox */
  contactEmail: 'e2e+demo-council@e2e.admit.app',
  address: {
    firstLine: '1 Example Street',
    secondLine: null,
    city: 'Edinburgh',
    postcode: 'EH1 1AA',
    country: 'Scotland',
  },
});

/**
 * Every demo account's address starts with this, and nothing else's does: it is how a reset finds
 * the demo parents, whose logins aren't tied to one council. Mail to them lands in the E2E test
 * mailbox.
 */
export const DEMO_ACCOUNT_PREFIX = 'e2e+demo-';

/** The first Admin of the demo council. Every other demo account is invited by this one. */
export const DEMO_ADMIN = Object.freeze({
  email: 'e2e+demo-admin@e2e.admit.app',
  firstName: 'Alex',
  lastName: 'Morgan',
  position: 'Admissions manager',
  vaultItem: 'Admit demo – admin',
});

/**
 * The account that creates the demo organisation through the API. Creating an organisation
 * needs the `organisation:create` permission, which only some dev organisations' Admin groups
 * hold: this one is an Admin on GearedApp [development].
 */
export const CREATOR = Object.freeze({
  organisationId: '67efd130f01b9883f128aee6',
  email: 'e2e+docs-admin@e2e.admit.app',
  vaultItem: 'GearedApp dev – docs-admin',
});

/** Dev, and nothing else. The scripts refuse to run against any other API or pool. */
export const DEV = Object.freeze({
  apiUrl: 'https://api-dev.admit.app',
  region: 'eu-west-2',
  userPoolId: 'eu-west-2_N6i1YC0yk',
  /** Organisation logos and other public files */
  publicBucket: 'admit-dev',
  /** Parameter Store names (AWS access to dev is the only credential the scripts need there) */
  ssm: {
    mongo: 'dev_MONGODB_CONNECTION',
    staffClientId: 'dev_MANAGER_CLIENT_ID',
    parentClientId: 'dev_PARENT_CLIENT_ID',
  },
});

/**
 * The API the scripts and the local web app call: dev's, unless ADMIT_API_URL names an API on
 * this machine (`http://localhost:<port>`), such as admit-backend built from a branch dev doesn't
 * run yet. That API must run with dev's settings (admit-service.env), so it reads and writes dev's
 * database; `checkApiReadsDev` (demo/lib/api.mjs) refuses one that doesn't.
 */
export const API_URL = apiUrl(process.env.ADMIT_API_URL);

function isThisMachine(host) {
  return ['localhost', '127.0.0.1'].includes(host);
}

function apiUrl(override) {
  if (!override) return DEV.apiUrl;
  const url = new URL(override);
  const local = url.protocol === 'http:' && isThisMachine(url.hostname) && url.port;
  if (!local || url.pathname !== '/') {
    throw new Error(`ADMIT_API_URL must be an API on this machine, such as http://localhost:3120, not ${override}`);
  }
  return url.origin;
}

/**
 * Where the local web app reports errors: nowhere, unless VITE_SENTRY_DSN names a stand-in on this
 * machine or a host that can't exist. A real one would send a demo run's errors to our Sentry project.
 */
export const SENTRY_DSN = sentryDsn(process.env.VITE_SENTRY_DSN);

function sentryDsn(override) {
  if (!override) return '';
  const host = URL.parse(override)?.hostname;
  if (!host || !(isThisMachine(host) || /\.(invalid|test|localhost)$/.test(host))) {
    // Without the address itself, which holds a key
    throw new Error(`VITE_SENTRY_DSN must be on this machine, or end in .invalid, .test or .localhost: ${host || 'it has no host'}. Unset it to report nothing`);
  }
  return override;
}

/** 1Password: sign-ins for every demo account, and the test mailbox's token */
export const VAULT = 'Admit E2E (dev)';
export const MAILBOX = Object.freeze({
  accountId: '62e879ebb78aed39c806361f4561d21a',
  databaseId: '757bafe3-6d52-4db8-b17f-df9ed3ea4c6d',
  tokenItem: 'Cloudflare – e2e mailbox API token',
});
