#!/usr/bin/env node
// Wipes the demo council's data, so `npm run demo:seed` starts from nothing. Keeps the
// organisation itself, its Admin role and its first Admin (DEMO_ADMIN), so the bootstrap never
// has to run again. Touches nothing outside the demo council:
//
// - records whose organisation is the demo council's id (checked by demoOrganisationId first)
// - demo staff logins (sign-in names start with the demo council's id) other than the first Admin
// - demo parents: accounts whose email starts with DEMO_ACCOUNT_PREFIX, the only addresses the
//   seed gives parents. A parent login can belong to several councils, so it is matched by
//   address, never by council.
//
//   npm run demo:reset            show what would go
//   npm run demo:reset -- --yes   delete it
import { DEMO, DEMO_ACCOUNT_PREFIX, DEMO_ADMIN } from './config.mjs';
import { attribute, deleteLogin, listUsers } from './lib/cognito.mjs';
import { demoOrganisationId, withDevDatabase } from './lib/mongo.mjs';

const apply = process.argv.includes('--yes');
const log = (msg) => console.log(`reset: ${msg}`);

await withDevDatabase(async (db) => {
  const orgId = await demoOrganisationId(db);
  const orgIdString = String(orgId);
  // Records name their council in one of these fields, as an object id or as text
  const byOrg = {
    $or: ['organisationId', 'organisation', 'organisation.id', 'organisation._id'].flatMap((field) => [
      { [field]: orgId },
      { [field]: orgIdString },
    ]),
  };
  const admin = await db.collection('users').findOne({ email: DEMO_ADMIN.email, ...byOrg });

  let total = 0;
  for (const { name } of await db.listCollections().toArray()) {
    if (name === 'organisations' || name.startsWith('system.')) continue;
    // The first Admin and the invite it signed up with stay
    const keep =
      name === 'users' && admin
        ? { _id: { $ne: admin._id } }
        : name === 'invitations'
          ? { email: { $ne: DEMO_ADMIN.email } }
          : {};
    const filter = { $and: [byOrg, keep] };
    const n = await db.collection(name).countDocuments(filter);
    if (!n) continue;
    total += n;
    log(`${apply ? 'deleting' : 'would delete'} ${n} from ${name}`);
    if (apply) await db.collection(name).deleteMany(filter);
  }

  // Parents are kept outside any one council: match the seed's own addresses
  const prefix = new RegExp(`^${DEMO_ACCOUNT_PREFIX.replace(/[+.]/g, '\\$&')}`);
  const parents = await db.collection('parents').countDocuments({ email: prefix });
  if (parents) {
    log(`${apply ? 'deleting' : 'would delete'} ${parents} demo parents`);
    if (apply) await db.collection('parents').deleteMany({ email: prefix });
  }

  // The organisation record holds its own settings lists: empty them, keep the Admin role
  const org = await db.collection('organisations').findOne({ _id: orgId });
  log(
    `${apply ? 'clearing' : 'would clear'} the organisation's ${org.schoolYears.length} school years, ` +
      `${org.cohorts.length} cohorts, ${org.models.length} week models, ${org.ratios.length} ratios ` +
      `and ${org.userGroups.length - 1} roles besides Admin`,
  );
  if (apply) {
    await db.collection('organisations').updateOne(
      { _id: orgId },
      {
        $set: {
          schoolYears: [],
          cohorts: [],
          models: [],
          ratios: [],
          catchmentAreas: [],
          userGroups: org.userGroups.filter((g) => g.name === 'Admin'),
        },
      },
    );
  }

  // Logins: demo staff (by council) and demo parents (by address), never the first Admin
  // Staff sign in as "<organisation id>:<email>", so the demo council's staff share that prefix
  const staff = (await listUsers(`preferred_username ^= "${orgIdString}:"`)).filter(
    (u) => attribute(u, 'email') !== DEMO_ADMIN.email,
  );
  const parentLogins = (await listUsers(`email ^= "${DEMO_ACCOUNT_PREFIX}"`)).filter(
    (u) =>
      attribute(u, 'email') !== DEMO_ADMIN.email &&
      [undefined, orgIdString].includes(attribute(u, 'custom:organisation_id')),
  );
  const logins = [...new Map([...staff, ...parentLogins].map((u) => [u.Username, u])).values()];
  log(`${apply ? 'deleting' : 'would delete'} ${logins.length} demo logins`);
  if (apply) for (const u of logins) await deleteLogin(u.Username);

  log(apply ? `done: ${total} records gone from ${DEMO.subdomain}` : `${total} records would go: run again with --yes`);
});
