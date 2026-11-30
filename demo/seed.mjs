#!/usr/bin/env node
// Fills the demo council with made-up data through Admit's API, signed in as the demo accounts,
// after `npm run demo:reset`. Each stage builds on the ones before it; the ids it makes are kept
// in demo/.seed-state.json (not committed) so a failed run can carry on from a stage:
//
//   npm run demo:seed                      every stage
//   npm run demo:seed -- --from forms      carry on from a stage, using the saved ids
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { DEMO_ADMIN } from './config.mjs';
import { api } from './lib/api.mjs';
import { signIn, staffUsername } from './lib/cognito.mjs';
import { demoOrganisationId, withDevDatabase } from './lib/mongo.mjs';
import { seedBookings, seedExtraHours, seedFunding, seedMessages, seedTrustedContacts } from './seed/activity.mjs';
import { seedApplications, seedDecisions, seedSchoolMatching, seedSuspectedDuplicate } from './seed/applications.mjs';
import { seedFamilies, seedStaff } from './seed/people.mjs';
import { seedFormsAndTags, seedNurseryYears, seedSchoolStages, seedStructure } from './seed/structure.mjs';

const STAGES = [
  ['structure', seedStructure],
  ['nursery-years', seedNurseryYears],
  ['school-stages', seedSchoolStages],
  ['forms', seedFormsAndTags],
  ['staff', seedStaff],
  ['families', seedFamilies],
  ['applications', seedApplications],
  ['decisions', seedDecisions],
  ['extra-hours', seedExtraHours],
  ['bookings', seedBookings],
  ['funding', seedFunding],
  ['trusted-contacts', seedTrustedContacts],
  ['messages', seedMessages],
  ['school-matching', seedSchoolMatching],
  ['suspected-duplicate', seedSuspectedDuplicate],
];

const statePath = new URL('./.seed-state.json', import.meta.url);
const fromIndex = process.argv.indexOf('--from');
const from = fromIndex > -1 ? process.argv[fromIndex + 1] : STAGES[0][0];
const start = STAGES.findIndex(([name]) => name === from);
if (start < 0) throw new Error(`No stage "${from}": ${STAGES.map(([n]) => n).join(', ')}`);

const organisationId = String(await withDevDatabase(demoOrganisationId));
const state = start > 0 && existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : { organisationId };
if (state.organisationId !== organisationId) throw new Error('The saved ids are for another demo council: run every stage');

const { accessToken } = await signIn({
  kind: 'staff',
  username: staffUsername(organisationId, DEMO_ADMIN.email),
  vaultItem: DEMO_ADMIN.vaultItem,
  email: DEMO_ADMIN.email,
});
const admin = api(accessToken);

for (const [name, run] of STAGES.slice(start)) {
  const log = (msg) => console.log(`seed ${name}: ${msg}`);
  try {
    await run({ admin, state, log, organisationId });
  } finally {
    writeFileSync(statePath, JSON.stringify(state, null, 2));
  }
}
console.log('seed: done');
