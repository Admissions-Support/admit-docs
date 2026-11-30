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
