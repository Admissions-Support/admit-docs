// The people: staff roles and accounts (invited by the demo Admin and signed up through the
// API), and parents who register themselves, confirm their email from the test mailbox, set up
// two-factor and add their children, as a family would in the parent portal.
import { DEMO_ACCOUNT_PREFIX } from '../config.mjs';
import { FAMILIES, STAFF } from '../data.mjs';
import { api } from '../lib/api.mjs';
import { signIn, staffUsername } from '../lib/cognito.mjs';
import { date, iso, CURRENT_YEAR_START } from '../lib/dates.mjs';
import { waitForMail } from '../lib/mailbox.mjs';
import { ensureVaultLogin } from '../lib/secrets.mjs';

const vaultNote = (what) => `${what} in the Admit demo council on dev, for Knowledge Base screenshots. Made by admit-docs demo/seed.mjs; a reset deletes the account, a seed makes it again with this password.`;

export async function seedStaff({ admin, state, log, organisationId }) {
  const ids = state.ids;
  const roles = await admin.get('/organisations/roles');
  const availableSlugs = new Set(roles.map((r) => r.slug));
  for (const s of STAFF) {
    if (!availableSlugs.has(s.roleSlug)) {
      throw new Error(`Demo council is missing configured role "${s.roleSlug}" (available: ${[...availableSlugs].join(', ')})`);
    }
  }
  ids.roles = Object.fromEntries(roles.map((r) => [r.slug, r.label]));

  ids.staff = {};
  for (const s of STAFF) {
    if (!s.email.startsWith(DEMO_ACCOUNT_PREFIX)) throw new Error(`${s.email} must start with ${DEMO_ACCOUNT_PREFIX}`);
    const password = ensureVaultLogin(s.vaultItem, { username: s.email, notes: vaultNote(`${s.firstName} ${s.lastName}, ${s.roleSlug}`) });
    const assignedLocationIds = s.locations.map((k) => ids.nurseries[k] ?? ids.schools[k]);
    const invitation = await admin.post('/invitations', {
      firstName: s.firstName,
      lastName: s.lastName,
      email: s.email,
      roleSlug: s.roleSlug,
      assignedLocationIds,
    });
    await api().post('/auth/sign-up', { invitationCode: String(invitation.id ?? invitation._id), password });
    const { accessToken } = await signIn({ kind: 'staff', username: staffUsername(organisationId, s.email), vaultItem: s.vaultItem, email: s.email });
    const me = await api(accessToken).get('/users/me');
    ids.staff[s.key] = String(me.id ?? me._id);
  }
  log(`${roles.length} configured roles; ${STAFF.length} staff invited, signed up and given two-factor`);
}

/** The code in the confirmation email (a link's `code=` or a code on its own line) */
function confirmationCode(text) {
  const fromLink = text.match(/[?&]code=([A-Za-z0-9-]+)/)?.[1];
  if (fromLink) return fromLink;
  const alone = text.match(/^\s*([A-Za-z0-9]{6,})\s*$/m)?.[1];
  if (alone) return alone;
  throw new Error(`No confirmation code in the email:\n${text.slice(0, 1000)}`);
}

/** A parent registers, confirms their email from the test mailbox and sets up two-factor */
export async function registerParent(f, organisationId) {
  const password = ensureVaultLogin(f.vaultItem, { username: f.email, notes: vaultNote(`${f.parent.firstName} ${f.parent.lastName}, a parent`) });
  const since = new Date();
  await api().post('/parents', { firstName: f.parent.firstName, lastName: f.parent.lastName, email: f.email, password, organisationId });
  const mail = await waitForMail(f.email, { since });
  await api().post('/parents/confirm-account', { confirmationCode: confirmationCode(mail.text_body), organisationId });
  const { accessToken } = await signIn({ kind: 'parent', username: f.email, vaultItem: f.vaultItem, email: f.email });
  const parent = api(accessToken);
  const me = await parent.get('/parents/profile');
  return { api: parent, id: String(me.id ?? me._id) };
}

export async function seedFamilies({ state, log, organisationId }) {
  const ids = state.ids;
  ids.parents = {};
  ids.children = {};
  for (const f of FAMILIES) {
    const { api: parent, id } = await registerParent(f, organisationId);
    ids.parents[f.key] = id;
    for (const c of f.children) {
      const [y, m, d] = c.born(CURRENT_YEAR_START);
      const child = await parent.post('/children', {
        firstName: c.firstName,
        lastName: c.lastName,
        dateOfBirth: iso(date(y, m, d)),
        sex: c.sex,
        attachments: [],
      });
      ids.children[c.key] = String(child.id ?? child._id);
    }
  }
  log(`${FAMILIES.length} parents registered, confirmed and given two-factor; ${Object.keys(ids.children).length} children added`);
}
