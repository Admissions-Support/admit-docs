// Applications in every status, made the way they happen in Admit: parents start, fill in and
// submit them; the council runs matching; staff place, grant, refuse or put children on the
// waiting list; a parent withdraws one. Both school years, nurseries and schools.
import { DUPLICATE_FAMILY, FAMILIES, SESSION_TYPES } from '../data.mjs';
import { CURRENT_YEAR_START, date, iso } from '../lib/dates.mjs';
import { api } from '../lib/api.mjs';
import { signIn } from '../lib/cognito.mjs';

/**
 * What happens to each child. `choices` are [place, session type] in order of preference, or
 * school keys; `outcome` is where the staff leave the first choice (or the application).
 */
export const PLAN = [
  // This school year: children at nursery now
  { child: 'zara', year: 'elcCurrent', form: 'nursery', choices: [['meadowbank', 'mornings']], outcome: 'GRANTED' },
  { child: 'ruby', year: 'elcCurrent', form: 'nursery', choices: [['riverside', 'afternoons']], outcome: 'GRANTED' },
  { child: 'noah', year: 'elcCurrent', form: 'nursery', choices: [['acorns', 'twoFullDays']], outcome: 'GRANTED' },
  { child: 'ella', year: 'elcCurrent', form: 'nursery', choices: [['hilltop', 'twoFullDays']], outcome: 'PLACED' },
  // Next school year: this round of applications
  { child: 'leo', year: 'elcNext', form: 'nursery', choices: [['meadowbank', 'mornings'], ['riverside', 'mornings']], outcome: 'MATCHED' },
  { child: 'amara', year: 'elcNext', form: 'nursery', choices: [['riverside', 'fullWeek'], ['acorns', 'fullWeek']], outcome: 'PLACED' },
  { child: 'finn', year: 'elcNext', form: 'nursery', choices: [['meadowbank', 'afternoons']], outcome: 'WAITING_LIST' },
  // A council refusal with its reason is "Placement rejected" (MARKED_AS_REJECTED is something else)
  { child: 'isla', year: 'elcNext', form: 'nursery', choices: [['meadowbank', 'twoFullDays']], outcome: 'PLACEMENT_REJECTED', reasons: ['NO_CAPACITY'] },
  { child: 'mateo', year: 'elcNext', form: 'nursery', choices: [['riverside', 'afternoons']], outcome: 'WITHDRAWN' },
  { child: 'layla', year: 'elcNext', form: 'nursery', choices: [['meadowbank', 'mornings']], outcome: 'DRAFT' },
  // Primary 1 is matched (seedSchoolMatching); S1 waits for its matching run
  { child: 'idris', year: 'schoolsNext', form: 'primary', schools: ['kirkbraePrimary'], outcome: 'MATCHED' },
  { child: 'erin', year: 'schoolsNext', form: 'primary', schools: ['stBrides', 'kirkbraePrimary'], outcome: 'MATCHED' },
  { child: 'lewis', year: 'schoolsNext', form: 'secondary', schools: ['kirkbraeHigh'], outcome: 'SUBMITTED' },
];

const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
const familyOf = (childKey) => FAMILIES.find((f) => f.children.some((c) => c.key === childKey));

/** A week of the chosen session: every weekday, or the first `allowance` days for full days */
function week(sessionId, typeKey) {
  const { allowance } = SESSION_TYPES.find((t) => t.key === typeKey);
  const days = weekdays.slice(0, allowance);
  return Object.fromEntries([...weekdays, 'saturday', 'sunday'].map((d) => [d, days.includes(d) ? sessionId : null]));
}

async function parentApi(family, cache) {
  if (!cache.has(family.key)) {
    const { accessToken } = await signIn({ kind: 'parent', username: family.email, vaultItem: family.vaultItem, email: family.email });
    cache.set(family.key, api(accessToken));
  }
  return cache.get(family.key);
}

/** The household and first-carer answers Admit requires before a parent can submit */
function requiredAnswers(family) {
  const address = {
    lineOne: family.street,
    lineTwo: 'Kirkbrae',
    lineThree: null,
    lineFour: null,
    postcode: family.postcode,
    uprn: null,
    eastings: family.eastings,
    northings: family.northings,
  };
  return {
    homeStatus: 'LIVING',
    homeLanguage: 'English',
    address,
    carers: [
      {
        title: 'Mx.',
        firstName: family.parent.firstName,
        lastName: family.parent.lastName,
        relationship: 'PARENT',
        mobile: '07700900123',
        email: family.email,
        isPreferredContact: true,
        address,
      },
    ],
  };
}

export async function seedApplications({ state, log }) {
  const { ids } = state;
  ids.applications = {};
  const parents = new Map();

  for (const p of PLAN) {
    const family = familyOf(p.child);
    const parent = await parentApi(family, parents);
    const application = await parent.post('/applications/initialise', {
      schoolYearId: ids.years[p.year],
      childId: ids.children[p.child],
      templateId: ids.forms[p.form],
    });
    const id = String(application.id ?? application._id);
    ids.applications[p.child] = id;

    const answers = requiredAnswers(family);
    await parent.patch(
      `/applications/${id}`,
      // Leave Layla's draft missing its carer and language answers so "Continue application"
      // opens on Parent/carer details (capture/shots/parents.mjs: openLaylasDraft).
      p.outcome === 'DRAFT'
        ? { homeStatus: answers.homeStatus, address: answers.address }
        : answers,
    );

    if (p.choices) {
      await parent.post(`/applications/${id}/choices`, {
        choices: p.choices.map(([place, type], i) => ({
          locationId: ids.nurseries[place],
          nbPreference: i + 1,
          type: 'USER_DEFINED',
          sessions: week(ids.sessions[place][p.year][type], type),
        })),
      });
    } else {
      // The school form asks which stage the child goes into; matching reads it
      await parent.patch(`/applications/${id}`, { yearStage: p.form === 'primary' ? 'primaryOne' : 'secondaryOne' });
      await parent.patch(`/applications/${id}/school-choices`, {
        choices: p.schools.map((school, i) => ({ schoolId: ids.schools[school], nbPreference: i + 1, type: 'USER_DEFINED' })),
      });
    }

    if (p.outcome !== 'DRAFT') await parent.patch(`/applications/${id}`, { isSubmittingApplication: true });
  }
  log(`${PLAN.length} applications started by parents, ${PLAN.filter((p) => p.outcome !== 'DRAFT').length} submitted`);
}

/** The council's side: matching for each nursery year, then each child's outcome */
export async function seedDecisions({ admin, state, log }) {
  const { ids } = state;
  for (const year of ['elcCurrent', 'elcNext']) {
    await admin.post('/matching', { choiceIndex: 0, schoolYearId: ids.years[year], type: 'nursery' });
  }

  const parents = new Map();
  for (const p of PLAN.filter((x) => !['DRAFT', 'SUBMITTED', 'MATCHED'].includes(x.outcome))) {
    const id = ids.applications[p.child];
    if (p.outcome === 'WITHDRAWN') {
      const parent = await parentApi(familyOf(p.child), parents);
      await parent.post(`/applications/withdraw/${id}`, {});
      continue;
    }
    const application = await admin.get(`/applications/${id}`);
    const choice = [...(application.choices ?? [])].sort((a, b) => a.nbPreference - b.nbPreference)[0];
    const choiceId = String(choice.id ?? choice._id);
    // Granting follows placing, as it does on screen
    const steps = p.outcome === 'GRANTED' ? ['PLACED', 'GRANTED'] : [p.outcome];
    for (const status of steps) {
      await admin.patch(`/applications/${id}/choices/${choiceId}`, {
        status,
        isSendEmail: false,
        ...(p.reasons ? { reasonsForRefusal: p.reasons } : {}),
      });
    }
  }
  log('matching run for both nursery years; places, grants, a waiting list, a refusal and a withdrawal');
}

/** The council runs Primary 1 matching for next year; S1 is left waiting for its own run */
export async function seedSchoolMatching({ admin, state, log }) {
  // School choices are scored (distance, catchment) before matching can place them
  const primary = PLAN.filter((p) => p.form === 'primary').map((p) => state.ids.applications[p.child])
  await admin.post('/scoring/score', { applicationIds: primary, applicationType: 'primary' })
  await admin.post('/matching', { choiceIndex: 0, schoolYearId: state.ids.years.schoolsNext, type: 'primary' })
  log('Primary 1 matching run for next year')
}

/**
 * Zara's father registers her again from his own account and applies, so the nightly duplicate
 * check (3am on dev) flags the two as a suspected duplicate for staff to compare and merge. The
 * flag appears the morning after a seed.
 */
export async function seedSuspectedDuplicate({ state, log, organisationId }) {
  const { ids } = state;
  const f = DUPLICATE_FAMILY;
  const { registerParent } = await import('./people.mjs');
  const parent = await registerParent(f, organisationId);
  ids.parents[f.key] = parent.id;
  const [y, m, d] = f.children[0].born(CURRENT_YEAR_START);
  const child = await parent.api.post('/children', {
    firstName: f.children[0].firstName,
    lastName: f.children[0].lastName,
    dateOfBirth: iso(date(y, m, d)),
    sex: f.children[0].sex,
    attachments: [],
  });
  ids.children[f.children[0].key] = String(child.id ?? child._id);
  const application = await parent.api.post('/applications/initialise', {
    schoolYearId: ids.years.elcCurrent,
    childId: ids.children[f.children[0].key],
    templateId: ids.forms.nursery,
  });
  const id = String(application.id ?? application._id);
  ids.applications[f.children[0].key] = id;
  await parent.api.patch(`/applications/${id}`, requiredAnswers(f));
  await parent.api.post(`/applications/${id}/choices`, {
    choices: [{ locationId: ids.nurseries.riverside, nbPreference: 1, type: 'USER_DEFINED', sessions: week(ids.sessions.riverside.elcCurrent.mornings, 'mornings') }],
  });
  await parent.api.patch(`/applications/${id}`, { isSubmittingApplication: true });
  log("Zara registered again by her father, with a submitted application: flagged as a suspected duplicate overnight");
}
