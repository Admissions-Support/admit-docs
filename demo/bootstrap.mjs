#!/usr/bin/env node
// Sets up the demo council on dev, once. Safe to run again: each step checks first and only
// does what is missing.
//
//   1. The organisation, created through Admit's API by the docs account (CREATOR).
//   2. Its Admin role (database: the API only edits the signed-in user's own organisation).
//   3. Its first Admin: an invite (database, same reason), accepted through the API's sign-up,
//      then two-factor set up as the app does. The sign-in goes in the vault as DEMO_ADMIN.
//
// Everything after this (other roles, staff, parents, data) is created through the API by
// `npm run demo:seed`, signed in as these accounts.
import { CREATOR, DEMO, DEMO_ADMIN } from './config.mjs';
import { api, organisationBySubdomain } from './lib/api.mjs';
import { uploadDemoAssets } from './lib/assets.mjs';
import { addToGroup, attribute, groupsOf, listUsers, signIn, staffUsername } from './lib/cognito.mjs';
import { demoOrganisationId, ObjectId, withDevDatabase } from './lib/mongo.mjs';
import { ensureVaultLogin } from './lib/secrets.mjs';

const log = (msg) => console.log(`bootstrap: ${msg}`);

async function ensureOrganisation() {
  const existing = await organisationBySubdomain(DEMO.subdomain);
  if (existing) {
    if (existing.name !== DEMO.name) throw new Error(`${DEMO.subdomain} belongs to "${existing.name}", not the demo council`);
    log(`organisation ${DEMO.subdomain} exists (${existing.id})`);
    return existing.id;
  }
  const creator = await signIn({
    kind: 'staff',
    username: staffUsername(CREATOR.organisationId, CREATOR.email),
    vaultItem: CREATOR.vaultItem,
    email: CREATOR.email,
  });
  log('uploading the Admit logo, icon and extra hours terms');
  const files = await uploadDemoAssets();
  const created = await api(creator.accessToken).post('/organisations', {
    name: DEMO.name,
    subdomain: DEMO.subdomain,
    localAuthority: DEMO.localAuthority,
    address: DEMO.address,
    brandColour: DEMO.brandColour,
    darkBrandColour: DEMO.darkBrandColour,
    ...files,
    website: 'https://admit.app',
    schoolCatchmentLookupUrl: null,
    contactEmail: DEMO.contactEmail,
    adminContacts: [
      {
        firstName: DEMO_ADMIN.firstName,
        lastName: DEMO_ADMIN.lastName,
        position: DEMO_ADMIN.position,
        email: DEMO_ADMIN.email,
      },
    ],
    additionalContacts: [],
    licences: ['ELC', 'Primary', 'Secondary'].map((type) => ({ type, expirationDate: '2099-12-31T00:00:00.000Z' })),
    status: 'Active',
    isCouncilSplitPermitted: true,
    isPartnerProviderSplitPermitted: true,
    isPrivateToPrivateSplitPermitted: false,
    isCrossModelSplitPermitted: false,
    isAutoWaitingListTransition: true,
    showSystemMessage: false,
  });
  log(`created organisation ${DEMO.subdomain} (${created.id ?? created._id})`);
  return String(created.id ?? created._id);
}

/**
 * The Admin role: the permissions of the creator's own Admin role, which are known to have a
 * matching sign-in group on dev (a permission without one makes sign-up fail half way).
 */
async function ensureAdminGroup(db) {
  const orgId = await demoOrganisationId(db);
  const source = await db.collection('organisations').findOne({ _id: new ObjectId(CREATOR.organisationId) });
  const permissions = source.userGroups.find((g) => g.name === 'Admin')?.permissions;
  if (!permissions?.length) throw new Error("The creator's organisation has no Admin role to copy");

  // A new organisation comes with an Admin role that can only send invites: give it everything
  const org = await db.collection('organisations').findOne({ _id: orgId });
  const existing = org.userGroups?.find((g) => g.name === 'Admin');
  if (existing) {
    const missing = permissions.filter((p) => !existing.permissions.includes(p));
    if (missing.length) {
      await db.collection('organisations').updateOne(
        { _id: orgId, 'userGroups.id': existing.id },
        { $set: { 'userGroups.$.permissions': permissions, 'userGroups.$.description': 'Everything in Admit' } },
      );
      log(`gave the Admin role all ${permissions.length} permissions`);
    } else {
      log('Admin role has every permission');
    }
    return { ...existing, permissions, description: 'Everything in Admit' };
  }
  const group = { id: new ObjectId().toString(), name: 'Admin', description: 'Everything in Admit', canBeDeleted: false, permissions };
  await db.collection('organisations').updateOne({ _id: orgId }, { $push: { userGroups: group } });
  log(`added the Admin role (${permissions.length} permissions)`);
  return group;
}

/**
 * A login's permission groups follow its role, as Admin's sign-up sets them. A role widened after
 * sign-up (the default Admin role above) leaves the login behind, so add what it lacks.
 */
async function syncLoginGroups(username, group) {
  const [login] = await listUsers(`preferred_username = "${username}"`);
  const has = new Set(await groupsOf(login.Username));
  const missing = [...group.permissions, 'managers'].filter((p) => !has.has(p));
  for (const name of missing) await addToGroup(login.Username, name);
  if (missing.length) log(`added ${missing.length} permission groups to ${DEMO_ADMIN.email}'s login`);
}

async function ensureAdminAccount(db, group) {
  const orgId = String(await demoOrganisationId(db));
  const username = staffUsername(orgId, DEMO_ADMIN.email);
  const [login] = await listUsers(`preferred_username = "${username}"`);

  const password = ensureVaultLogin(DEMO_ADMIN.vaultItem, {
    username: DEMO_ADMIN.email,
    url: `https://dashboard-${DEMO.subdomain}.admit.app`,
    notes: `First Admin of the Admit demo council (${DEMO.subdomain}) on dev, for Knowledge Base screenshots. Made by admit-docs demo/bootstrap.mjs.`,
  });

  if (!login) {
    const now = new Date();
    let invitation = await db.collection('invitations').findOne({
      email: DEMO_ADMIN.email,
      organisationId: orgId,
      status: 'Pending',
      expirationDate: { $gt: now },
    });
    if (!invitation) {
      const doc = {
        firstName: DEMO_ADMIN.firstName,
        lastName: DEMO_ADMIN.lastName,
        email: DEMO_ADMIN.email,
        role: { id: group.id, name: group.name, description: group.description },
        expirationDate: new Date(now.getTime() + 7 * 24 * 3600 * 1000),
        organisationId: orgId,
        status: 'Pending',
        assignedChildIds: [],
        trusteeMeta: null,
        assignedLocationIds: null,
        createdAt: now,
        updatedAt: now,
        __v: 0,
      };
      const { insertedId } = await db.collection('invitations').insertOne(doc);
      invitation = { ...doc, _id: insertedId };
      log('added the first Admin invite');
    }
    await api().post('/auth/sign-up', { invitationCode: String(invitation._id), password });
    log(`signed up ${DEMO_ADMIN.email}`);
  } else if (!attribute(login, 'preferred_username')) {
    throw new Error(`${DEMO_ADMIN.email} exists but has no sign-in name: its sign-up failed half way`);
  }

  await syncLoginGroups(username, group);

  // Signing in sets up the authenticator the first time, and proves the account works
  const { accessToken } = await signIn({ kind: 'staff', username, vaultItem: DEMO_ADMIN.vaultItem, email: DEMO_ADMIN.email });
  const me = await api(accessToken).get('/users/me');
  if (String(me.organisationId) !== orgId) throw new Error(`${DEMO_ADMIN.email} signed in to ${me.organisationId}, not the demo council`);
  log(`${DEMO_ADMIN.email} signs in to the demo council with two-factor (role: ${me.role?.name})`);
}

const orgId = await ensureOrganisation();
await withDevDatabase(async (db) => {
  const group = await ensureAdminGroup(db);
  await ensureAdminAccount(db, group);
});
log(`done: the demo council is ${orgId}`);
