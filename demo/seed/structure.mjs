// The council's set-up, as its Admin would make it in Settings and Locations: cohorts, week
// models, ratios, session types, nurseries and schools, school years with their intakes, areas,
// sessions and capacity, application forms and tags.
import { AREAS, COHORTS, FORMS, MODELS, NURSERIES, RATIOS, SCHOOLS, SESSION_TYPES, TAGS } from '../data.mjs';
import { CURRENT_YEAR_START, date, iso, timeOfDay, yearName } from '../lib/dates.mjs';

const byName = (list, name, what) => {
  const found = list?.find((x) => x.name === name);
  if (!found) throw new Error(`Couldn't find the ${what} "${name}" in the API's answer`);
  return String(found.id ?? found._id);
};

const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
const allDays = [...weekdays, 'saturday', 'sunday'];

/** ELC: August to August, with intakes in August, January and April (West Lothian's pattern) */
function elcYear(y, ids) {
  const twos = (from, to) => ({ cohortId: ids.cohorts.twos, eligibleFrom: iso(from), eligibleTo: iso(to) });
  const threeFour = (from, to) => ({ cohortId: ids.cohorts.threeFour, eligibleFrom: iso(from), eligibleTo: iso(to) });
  const start = date(y, 8, 12);
  const end = date(y + 1, 8, 8);
  return {
    name: `Nursery ${yearName(y)}`,
    type: 'elc',
    startDate: iso(start),
    endDate: iso(end),
    // Applications close in March, before the year starts in August
    applicationDeadline: iso(date(y, 3, 15)),
    fundedHoursCap: 1140,
    freezeAfterDeadline: false,
    nonOperatingDays: [
      { name: 'Christmas holidays', startsAt: iso(date(y, 12, 23)), endsAt: iso(date(y + 1, 1, 5)) },
      { name: 'Spring holidays', startsAt: iso(date(y + 1, 4, 3)), endsAt: iso(date(y + 1, 4, 17)) },
    ],
    cohorts: [
      { id: ids.cohorts.twos, name: '2 year olds', start: iso(date(y - 2, 3, 1)), end: iso(date(y - 1, 2, 28)) },
      { id: ids.cohorts.threeFour, name: '3 and 4 year olds', start: iso(date(y - 5, 3, 1)), end: iso(date(y - 2, 2, 28)) },
      { id: ids.cohorts.deferred, name: 'Deferred entry', start: iso(date(y - 6, 1, 1)), end: iso(date(y - 5, 2, 28)) },
    ],
    intakes: [
      {
        name: 'August intake',
        type: 'ELC',
        start: iso(start),
        deadline: iso(date(y + 1, 3, 15)),
        end: iso(date(y + 1, 4, 1)),
        cohortEligibility: [twos(date(y - 2, 3, 1), date(y - 2, 8, 31)), threeFour(date(y - 5, 3, 1), date(y - 3, 8, 31))],
      },
      {
        name: 'January intake',
        type: 'ELC',
        start: iso(date(y + 1, 1, 6)),
        deadline: iso(date(y + 1, 3, 15)),
        end: iso(date(y + 1, 4, 15)),
        cohortEligibility: [twos(date(y - 2, 9, 1), date(y - 2, 12, 31)), threeFour(date(y - 3, 9, 1), date(y - 3, 12, 31))],
      },
      {
        name: 'April intake',
        type: 'ELC',
        start: iso(date(y + 1, 4, 22)),
        deadline: iso(date(y + 1, 6, 15)),
        end: iso(end),
        cohortEligibility: [twos(date(y - 1, 1, 1), date(y - 1, 2, 28)), threeFour(date(y - 2, 1, 1), date(y - 2, 2, 28))],
      },
    ],
  };
}

/** Schools: August to June, with a Primary 1 and an S1 intake and a deadline in January */
function schoolsYear(y, ids) {
  const start = date(y, 8, 14);
  const end = date(y + 1, 6, 30);
  const p1 = { from: date(y - 5, 3, 1), to: date(y - 4, 2, 28) };
  const s1 = { from: date(y - 12, 3, 1), to: date(y - 11, 2, 28) };
  return {
    name: `Schools ${yearName(y)}`,
    type: 'schools',
    startDate: iso(start),
    endDate: iso(end),
    applicationDeadline: iso(date(y, 1, 31)),
    freezeAfterDeadline: false,
    nonOperatingDays: [],
    cohorts: [
      { id: ids.cohorts.primary, name: 'Primary', start: iso(p1.from), end: iso(p1.to) },
      { id: ids.cohorts.secondary, name: 'Secondary', start: iso(s1.from), end: iso(s1.to) },
    ],
    intakes: [
      {
        name: 'Primary 1',
        type: 'PRIMARY',
        start: iso(start),
        deadline: iso(date(y + 1, 1, 31)),
        end: iso(end),
        cohortEligibility: [
          { cohortId: ids.cohorts.primary, eligibleFrom: iso(p1.from), eligibleTo: iso(p1.to) },
          // The school-year form gives each intake a row per cohort, as here. Admit's API takes the
          // first intake with no row for a child's cohort as theirs, so without this row every S1
          // child lands on Primary 1 and is refused. Only babies born this school year match it.
          { cohortId: ids.cohorts.secondary, eligibleFrom: iso(start), eligibleTo: iso(end) },
        ],
      },
      {
        name: 'S1',
        type: 'SECONDARY',
        start: iso(start),
        deadline: iso(date(y + 1, 1, 31)),
        end: iso(end),
        cohortEligibility: [{ cohortId: ids.cohorts.secondary, eligibleFrom: iso(s1.from), eligibleTo: iso(s1.to) }],
      },
    ],
  };
}

export async function seedStructure({ admin, state, log }) {
  const ids = (state.ids ??= {});

  // Cohorts, week models and ratios live on the organisation record: each call returns it
  ids.cohorts = {};
  for (const c of COHORTS) {
    const isUsedForIntake = c.isUsedForIntake || ['primary', 'secondary'].includes(c.key);
    const org = await admin.post('/organisations/cohorts', { name: c.name, isUsedForIntake, isDeferredCohort: c.isDeferredCohort });
    ids.cohorts[c.key] = byName(org.cohorts, c.name, 'cohort');
  }
  ids.models = {};
  for (const m of MODELS) {
    const org = await admin.post('/organisations/models', { name: m.name, nbHoursPerWeek: m.nbHoursPerWeek });
    ids.models[m.key] = byName(org.models, m.name, 'week model');
  }
  ids.ratios = {};
  for (const r of RATIOS) {
    const org = await admin.post('/organisations/ratios', {
      name: r.name,
      from: r.from,
      to: r.to,
      nbChildrenPerStaffMember: r.nbChildrenPerStaffMember,
      cohorts: r.cohorts.map((k) => ({ id: ids.cohorts[k] })),
    });
    ids.ratios[r.key] = byName(org.ratios, r.name, 'ratio');
  }
  log(`${COHORTS.length} cohorts, ${MODELS.length} week models, ${RATIOS.length} ratios`);

  ids.sessionTypes = {};
  for (const t of SESSION_TYPES) {
    const created = await admin.post('/session-types', {
      name: t.name,
      allowance: t.allowance,
      operatingDays: t.operatingDays,
      isAdditionalSessionType: false,
      hasFlexiblePlacementEnabled: false,
      timing: t.timing,
      visibility: 'GLOBAL',
    });
    ids.sessionTypes[t.key] = String(created.id ?? created._id);
  }
  log(`${SESSION_TYPES.length} session types`);

  // Areas first, so each nursery is put in its area as it is made (as Locations does). Creating
  // an area with its locations in one call failed on dev with a database transaction error.
  ids.areas = {};
  for (const a of AREAS) {
    const created = await admin.post('/areas', { name: a.name });
    ids.areas[a.key] = String(created.id ?? created._id);
  }

  // Places before school years: a new school year then sets up each one's year for itself
  ids.nurseries = {};
  for (const n of NURSERIES) {
    const created = await admin.post('/locations', {
      name: n.name,
      type: 'ELC',
      providerType: n.providerType,
      serviceProviderNumber: `CS20${n.seedCode}`,
      careInspectorNumber: `CI${n.seedCode}`,
      seedCode: n.seedCode,
      address: n.address,
      keyContact: { firstName: n.contact.firstName, lastName: n.contact.lastName, email: `e2e+demo-location-${n.key}@e2e.admit.app` },
      contactNumber: n.contact.phone,
      status: 'ACTIVE',
      areas: [ids.areas[n.area]],
      benhAvailability: [],
    });
    ids.nurseries[n.key] = String(created.id ?? created._id);
  }
  ids.schools = {};
  for (const s of SCHOOLS) {
    const created = await admin.post('/school-locations/', {
      name: s.name,
      type: s.type,
      number: s.number,
      seedCode: s.seedCode,
      address: s.address,
      keyContact: { firstName: s.contact.firstName, lastName: s.contact.lastName, email: `e2e+demo-school-${s.key}@e2e.admit.app` },
      status: 'ACTIVE',
    });
    ids.schools[s.key] = String(created.id ?? created._id);
  }
  log(`${NURSERIES.length} nurseries and childminders, ${SCHOOLS.length} schools`);

  // This school year and next, for nurseries and for schools
  ids.years = {};
  for (const [key, body] of [
    ['elcCurrent', elcYear(CURRENT_YEAR_START, ids)],
    ['elcNext', elcYear(CURRENT_YEAR_START + 1, ids)],
    ['schoolsCurrent', schoolsYear(CURRENT_YEAR_START, ids)],
    ['schoolsNext', schoolsYear(CURRENT_YEAR_START + 1, ids)],
  ]) {
    const org = await admin.post('/organisations/school-years', body);
    ids.years[key] = byName(org.schoolYears, body.name, 'school year');
  }
  log(`school years ${Object.keys(ids.years).length}`);
  return ids;
}

/** Each nursery's year: opening hours, capacity per ratio, sessions and how many places each has */
export async function seedNurseryYears({ admin, state, log }) {
  const { ids } = state;
  for (const n of NURSERIES) {
    for (const yearKey of ['elcCurrent', 'elcNext']) {
      const schoolYearId = ids.years[yearKey];
      const found = await admin.get(`/operations/locations/${ids.nurseries[n.key]}?schoolYearId=${schoolYearId}`);
      const operation = Array.isArray(found) ? found[0] : found;
      const opId = String(operation.id ?? operation._id);
      const open = { start: timeOfDay('08:00'), end: timeOfDay('18:00') };
      await admin.patch(`/operations/${opId}`, {
        // showOnApplicationForm: the nursery is offered to parents choosing where to apply
        ratios: [
          { ratioId: ids.ratios.twos, maxCapacity: n.capacity.twos, showOnApplicationForm: true },
          { ratioId: ids.ratios.threeFive, maxCapacity: n.capacity.threeFive, showOnApplicationForm: true },
        ],
        maxPhysicalCapacity: n.capacity.twos + n.capacity.threeFive,
        openingHours: Object.fromEntries(allDays.map((d) => [d, weekdays.includes(d) ? open : null])),
        // Only a partner provider's year takes week models; a council nursery's sessions carry theirs
        ...(n.providerType === 'PARTNER_PROVIDER' ? { weekModelIds: [ids.models[n.model]] } : {}),
      });

      const types = n.sessions.map((k) => SESSION_TYPES.find((t) => t.key === k));
      const perDay = (t) =>
        [['twos', n.capacity.twos], ['threeFive', n.capacity.threeFive]].map(([ratio, cap]) => ({
          sessionTypeId: ids.sessionTypes[t.key],
          ratioId: ids.ratios[ratio],
          capacity: Math.max(1, Math.round(cap / (t.timing === 'FULL_DAY' ? 2 : 1))),
        }));
      await admin.post(`/operations/${opId}/resources/`, {
        sessionTypeIds: types.map((t) => ids.sessionTypes[t.key]),
        capacities: [Object.fromEntries(allDays.map((d) => [d, weekdays.includes(d) ? types.flatMap(perDay) : []]))],
      });

      for (const t of types) {
        const location = await admin.post(`/locations/${ids.nurseries[n.key]}/sessions`, {
          name: t.name,
          typeId: ids.sessionTypes[t.key],
          modelId: ids.models[n.model],
          schoolYearId,
          times: Object.fromEntries(weekdays.map((d) => [d, { start: timeOfDay(t.times[0]), end: timeOfDay(t.times[1]) }])),
        });
        // The answer is the whole location: keep this session's id for the applications
        const session = (location.sessions ?? []).find(
          (s) => s.name === t.name && String(s.schoolYear?.id ?? s.schoolYearId ?? s.schoolYear) === schoolYearId,
        );
        if (!session) throw new Error(`No session "${t.name}" for ${n.name} in the API's answer`);
        ((ids.sessions ??= {})[n.key] ??= {})[yearKey] ??= {};
        ids.sessions[n.key][yearKey][t.key] = String(session.id ?? session._id);
      }
    }
  }
  log(`opening hours, capacity and sessions for ${NURSERIES.length} places, both years`);
}

/** Application forms (enabled for every school year of their kind) and tags */
export async function seedFormsAndTags({ admin, state, log }) {
  const { ids } = state;
  ids.forms = {};
  for (const f of FORMS) {
    const schoolYears = f.applicationType === 'ELC' ? [ids.years.elcCurrent, ids.years.elcNext] : [ids.years.schoolsCurrent, ids.years.schoolsNext];
    const created = await admin.post('/application-templates', {
      name: f.name,
      description: f.description,
      applicationType: f.applicationType,
      cohorts: f.cohorts.map((k) => ({ id: ids.cohorts[k], name: COHORTS.find((c) => c.key === k).name })),
      schoolYears,
    });
    ids.forms[f.key] = String(created.id ?? created._id);
    await admin.patch(`/application-templates/${ids.forms[f.key]}`, { isEnabled: true });
  }
  ids.tags = {};
  for (const name of TAGS) {
    const created = await admin.post('/application-tags', { name });
    ids.tags[name] = String(created.id ?? created._id);
  }
  log(`${FORMS.length} application forms, ${TAGS.length} tags`);
}

/** Each school's places per stage, for this school year and next */
export async function seedSchoolStages({ admin, state, log }) {
  const { ids } = state;
  const primary = ['primaryOne', 'primaryTwo', 'primaryThree', 'primaryFour', 'primaryFive', 'primarySix', 'primarySeven'];
  const secondary = ['secondaryOne', 'secondaryTwo', 'secondaryThree', 'secondaryFour', 'secondaryFive', 'secondarySix'];
  for (const s of SCHOOLS) {
    const stages = s.type.startsWith('PRIMARY') ? primary : secondary;
    const capacity = { type: s.type.startsWith('PRIMARY') ? 'PrimaryCapacity' : 'SecondaryCapacity', ...Object.fromEntries(stages.map((k) => [k, s.capacity])) };
    for (const yearKey of ['schoolsCurrent', 'schoolsNext']) {
      await admin.patch(`/school-locations/${ids.schools[s.key]}`, {
        stage: { schoolYearId: ids.years[yearKey], maxPhysicalCapacity: s.capacity * stages.length, capacity },
      });
    }
  }
  log(`places per stage for ${SCHOOLS.length} schools, both years`);
}
