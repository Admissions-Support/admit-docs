// The demo council's made-up content. Every name, place, address and number here is invented.
// The town is Kirkbrae, which doesn't exist; postcodes use the area "KB", which isn't a UK
// postcode area; phone numbers are in Ofcom's range kept for drama (0131 496 0000 to 0999).
// The set-up copies the shape of West Lothian's: 2 year olds and 3 and 4 year olds, 38 and 50
// week models, intakes in August, January and April.

export const COHORTS = [
  { key: 'twos', name: '2 year olds', isUsedForIntake: true, isDeferredCohort: false },
  { key: 'threeFour', name: '3 and 4 year olds', isUsedForIntake: true, isDeferredCohort: false },
  { key: 'deferred', name: 'Deferred entry', isUsedForIntake: false, isDeferredCohort: true },
  { key: 'primary', name: 'Primary', isUsedForIntake: false, isDeferredCohort: false },
  { key: 'secondary', name: 'Secondary', isUsedForIntake: false, isDeferredCohort: false },
];

export const MODELS = [
  { key: 'term', name: '38 weeks (term time)', nbHoursPerWeek: 30 },
  { key: 'year', name: '50 weeks (all year)', nbHoursPerWeek: 22.8 },
];

export const RATIOS = [
  { key: 'twos', name: '2 year olds', from: { unit: 'YEARS', value: 2 }, to: { unit: 'YEARS', value: 3 }, nbChildrenPerStaffMember: 5, cohorts: ['twos'] },
  { key: 'threeFive', name: '3 to 5 year olds', from: { unit: 'YEARS', value: 3 }, to: { unit: 'YEARS', value: 6 }, nbChildrenPerStaffMember: 8, cohorts: ['threeFour', 'deferred'] },
];

const weekdays = { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true, saturday: false, sunday: false };

/** `allowance` is how many of the session a child gets each week */
export const SESSION_TYPES = [
  { key: 'mornings', name: 'Mornings', allowance: 5, timing: 'AM', times: ['08:30', '11:45'] },
  { key: 'afternoons', name: 'Afternoons', allowance: 5, timing: 'PM', times: ['12:45', '16:00'] },
  { key: 'twoFullDays', name: 'Two full days', allowance: 2, timing: 'FULL_DAY', times: ['08:30', '16:00'] },
  { key: 'fullWeek', name: 'Five full days', allowance: 5, timing: 'FULL_DAY', times: ['08:00', '18:00'] },
].map((t) => ({ ...t, operatingDays: weekdays }));

const town = 'Kirkbrae';

export const NURSERIES = [
  {
    key: 'meadowbank',
    name: 'Meadowbank Nursery',
    providerType: 'COUNCIL',
    area: 'north',
    seedCode: '9100101',
    address: { streetAddress: '12 Meadowbank Road', postcode: 'KB1 4QT' },
    contact: { firstName: 'Fiona', lastName: 'Cairns', phone: '0131 496 0101' },
    model: 'term',
    sessions: ['mornings', 'afternoons', 'twoFullDays'],
    capacity: { twos: 10, threeFive: 40 },
    extraHours: true,
  },
  {
    key: 'riverside',
    name: 'Riverside Early Learning Centre',
    providerType: 'COUNCIL',
    area: 'south',
    seedCode: '9100102',
    address: { streetAddress: '3 Mill Lane', postcode: 'KB3 2HD' },
    contact: { firstName: 'Kwame', lastName: 'Mensah', phone: '0131 496 0102' },
    model: 'year',
    sessions: ['mornings', 'afternoons', 'fullWeek'],
    capacity: { twos: 8, threeFive: 32 },
  },
  {
    key: 'acorns',
    name: 'Little Acorns Nursery',
    providerType: 'PARTNER_PROVIDER',
    area: 'north',
    seedCode: '9100103',
    address: { streetAddress: '44 Station Brae', postcode: 'KB1 7LP' },
    contact: { firstName: 'Priya', lastName: 'Nair', phone: '0131 496 0103' },
    model: 'year',
    sessions: ['twoFullDays', 'fullWeek'],
    capacity: { twos: 6, threeFive: 24 },
  },
  {
    key: 'hilltop',
    name: 'Hilltop Childminding',
    providerType: 'CHILD_MINDER',
    area: 'south',
    seedCode: '9100104',
    address: { streetAddress: '8 Hilltop View', postcode: 'KB3 5RW' },
    contact: { firstName: 'Agnieszka', lastName: 'Nowak', phone: '0131 496 0104' },
    model: 'year',
    sessions: ['twoFullDays'],
    capacity: { twos: 2, threeFive: 4 },
  },
].map((n) => ({ ...n, address: { ...n.address, streetAddressTwo: null, city: town } }));

export const SCHOOLS = [
  {
    key: 'kirkbraePrimary',
    name: 'Kirkbrae Primary School',
    type: 'PRIMARY_NON_DENOMINATIONAL',
    number: '9200101',
    seedCode: '9200101',
    address: { streetAddress: '1 School Wynd', postcode: 'KB1 2AA' },
    contact: { firstName: 'Graham', lastName: 'Lindsay' },
    capacity: 30,
  },
  {
    key: 'stBrides',
    name: "St Bride's Primary School",
    type: 'PRIMARY',
    number: '9200102',
    seedCode: '9200102',
    address: { streetAddress: '20 Chapel Street', postcode: 'KB3 1BX' },
    contact: { firstName: 'Maria', lastName: 'Rossi' },
    capacity: 25,
  },
  {
    key: 'kirkbraeHigh',
    name: 'Kirkbrae High School',
    type: 'SECONDARY_NON_DENOMINATIONAL',
    number: '9200201',
    seedCode: '9200201',
    address: { streetAddress: '100 Academy Road', postcode: 'KB2 6JS' },
    contact: { firstName: 'Ewan', lastName: 'Ferguson' },
    capacity: 150,
  },
].map((s) => ({ ...s, address: { ...s.address, streetAddressTwo: null, city: town } }));

export const AREAS = [
  { key: 'north', name: 'Kirkbrae North' },
  { key: 'south', name: 'Kirkbrae South' },
];

export const TAGS = ['Additional support needs', 'Sibling at the nursery', 'Moving into the area'];

export const FORMS = [
  { key: 'nursery', name: 'Nursery application', applicationType: 'ELC', cohorts: ['twos', 'threeFour', 'deferred'], description: 'For a funded place at a nursery or childminder' },
  { key: 'primary', name: 'Primary 1 application', applicationType: 'PRIMARY', cohorts: ['primary'], description: 'For a place in Primary 1' },
  { key: 'secondary', name: 'S1 application', applicationType: 'SECONDARY', cohorts: ['secondary'], description: 'For a place in S1' },
];

/** Roles besides Admin, with West Lothian's permissions for the same jobs */
export const ROLES = [
  {
    key: 'nursery',
    name: 'Nursery staff',
    description: 'Applications, extra hours and messages for their own nursery',
    permissions: ['application:fetch', 'application:update', 'location:fetch', 'extra-hours', 'messaging:fetch', 'messaging:create'],
  },
  {
    key: 'school',
    name: 'School staff',
    description: 'Applications for their own school',
    permissions: ['application:fetch', 'application:update', 'location:fetch'],
  },
  {
    key: 'readOnly',
    name: 'Read only',
    description: 'Can look at applications, locations and reports',
    permissions: ['application:fetch', 'location:fetch', 'reporting'],
  },
  {
    key: 'partner',
    // Exactly this: Admit shows the partner provider screens only to a role with this name
    name: 'Partner Provider',
    description: 'Staff at a partner provider nursery',
    permissions: ['location:fetch', 'location:update', 'location:create', 'location:delete', 'organisation:users:list', 'users:fetch'],
  },
];

/** Staff besides the first Admin. `role` is a ROLES key, or 'Admin'; `locations` are place keys */
export const STAFF = [
  { key: 'officer', firstName: 'Jordan', lastName: 'Reid', role: 'Admin', locations: [] },
  { key: 'nursery', firstName: 'Hannah', lastName: 'Brodie', role: 'nursery', locations: ['meadowbank'] },
  { key: 'school', firstName: 'Callum', lastName: 'Watt', role: 'school', locations: ['kirkbraePrimary'] },
  { key: 'readonly', firstName: 'Leah', lastName: 'Thomson', role: 'readOnly', locations: [] },
  { key: 'partner', firstName: 'Priya', lastName: 'Nair', role: 'partner', locations: ['acorns'] },
].map((s) => ({ ...s, email: `e2e+demo-${s.key}@e2e.admit.app`, vaultItem: `Admit demo – ${s.key}` }));

/**
 * Families. A child's date of birth is worked out from the year the current school year starts
 * (Y), so the same child is the same age in every seed. What happens to each child's
 * applications is in seed/applications.mjs, by child key.
 */
export const FAMILIES = [
  { key: 'rahman', parent: { firstName: 'Aisha', lastName: 'Rahman' }, street: '7 Burnside Crescent', postcode: 'KB1 3EF',
    children: [
      { key: 'zara', firstName: 'Zara', sex: 'female', born: (Y) => [Y - 4, 5, 14] },
      { key: 'idris', firstName: 'Idris', sex: 'male', born: (Y) => [Y - 4, 11, 2] },
    ] },
  { key: 'mackenzie', parent: { firstName: 'Tom', lastName: 'Mackenzie' }, street: '15 Loch View', postcode: 'KB3 4GH',
    children: [{ key: 'ruby', firstName: 'Ruby', sex: 'female', born: (Y) => [Y - 2, 4, 21] }] },
  { key: 'kowalska', parent: { firstName: 'Olivia', lastName: 'Kowalska' }, street: '2 Elm Row', postcode: 'KB1 6JK',
    children: [{ key: 'leo', firstName: 'Leo', sex: 'male', born: (Y) => [Y - 2, 6, 9] }] },
  { key: 'okafor', parent: { firstName: 'Chidi', lastName: 'Okafor' }, street: '31 Kirk Street', postcode: 'KB1 2LM',
    children: [{ key: 'amara', firstName: 'Amara', sex: 'female', born: (Y) => [Y - 2, 5, 30] }] },
  { key: 'kelly', parent: { firstName: 'Siobhan', lastName: 'Kelly' }, street: '9 Glebe Road', postcode: 'KB3 7NP',
    children: [
      { key: 'finn', firstName: 'Finn', sex: 'male', born: (Y) => [Y - 2, 7, 3] },
      { key: 'erin', firstName: 'Erin', sex: 'female', born: (Y) => [Y - 4, 6, 18] },
    ] },
  { key: 'alsayed', parent: { firstName: 'Mohammed', lastName: 'Al-Sayed' }, street: '48 Bridge Street', postcode: 'KB3 1QR',
    children: [{ key: 'layla', firstName: 'Layla', sex: 'female', born: (Y) => [Y - 2, 3, 12] }] },
  { key: 'johnston', parent: { firstName: 'Emma', lastName: 'Johnston' }, street: '5 Orchard Gardens', postcode: 'KB1 8ST',
    children: [{ key: 'noah', firstName: 'Noah', sex: 'male', born: (Y) => [Y - 4, 2, 25] }] },
  { key: 'grant', parent: { firstName: 'Hamish', lastName: 'Grant' }, street: '22 Whinhill Road', postcode: 'KB2 3UV',
    children: [
      { key: 'isla', firstName: 'Isla', sex: 'female', born: (Y) => [Y - 2, 8, 1] },
      { key: 'lewis', firstName: 'Lewis', sex: 'male', born: (Y) => [Y - 11, 9, 15] },
    ] },
  { key: 'pereira', parent: { firstName: 'Ana', lastName: 'Pereira' }, street: '11 Castle Wynd', postcode: 'KB2 5WX',
    children: [{ key: 'mateo', firstName: 'Mateo', sex: 'male', born: (Y) => [Y - 2, 4, 4] }] },
  { key: 'duncan', parent: { firstName: 'Kirsty', lastName: 'Duncan' }, street: '3 Rowan Terrace', postcode: 'KB3 9YZ',
    trustedContact: { firstName: 'Margaret', lastName: 'Duncan', relationship: 'Grandparent' },
    children: [{ key: 'ella', firstName: 'Ella', sex: 'female', born: (Y) => [Y - 3, 10, 7] }] },
].map((f, i) => ({
  ...f,
  // A made-up British National Grid reference for the home, near one point: school scoring
  // needs one (real parents get it from the address lookup, which can't find Kirkbrae)
  eastings: 301000 + i * 150,
  northings: 668000 + i * 120,
  email: `e2e+demo-parent-${f.key}@e2e.admit.app`,
  vaultItem: `Admit demo – parent ${f.key}`,
  children: f.children.map((c) => ({ ...c, lastName: f.parent.lastName })),
}));

/** Zara Rahman's father, who registers her a second time from his own account (seedSuspectedDuplicate) */
export const DUPLICATE_FAMILY = {
  key: 'rahman2',
  parent: { firstName: 'Yusuf', lastName: 'Rahman' },
  street: '7 Burnside Crescent',
  postcode: 'KB1 3EF',
  eastings: 301000,
  northings: 668000,
  email: 'e2e+demo-parent-rahman2@e2e.admit.app',
  vaultItem: 'Admit demo – parent rahman2',
  children: [{ key: 'zaraAgain', firstName: 'Zara', lastName: 'Rahman', sex: 'female', born: (Y) => [Y - 4, 5, 14] }],
};
