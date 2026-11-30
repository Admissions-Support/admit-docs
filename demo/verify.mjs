#!/usr/bin/env node
// After a seed: each child's application status beside what the seed meant it to be.
//   npm run demo:verify
import { readFileSync } from 'node:fs';
import { DEMO_ADMIN } from './config.mjs';
import { api } from './lib/api.mjs';
import { signIn, staffUsername } from './lib/cognito.mjs';
import { PLAN } from './seed/applications.mjs';
const state = JSON.parse(readFileSync(new URL('./.seed-state.json', import.meta.url)));
const { accessToken } = await signIn({ kind: 'staff', username: staffUsername(state.organisationId, DEMO_ADMIN.email), vaultItem: DEMO_ADMIN.vaultItem, email: DEMO_ADMIN.email });
const admin = api(accessToken);
for (const p of PLAN) {
  const a = await admin.get(`/applications/${state.ids.applications[p.child]}`);
  const choices = [...(a.choices ?? [])].sort((x, y) => x.nbPreference - y.nbPreference).map((c) => c.status).join(',');
  console.log(p.child.padEnd(6), 'want', p.outcome.padEnd(18), 'app', String(a.status).padEnd(18), 'choices', choices);
}
