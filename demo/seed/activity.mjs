// What happens once children have places: extra hours on sale and booked, payments, a partner
// provider's funding request, a trusted contact, and conversations between parents and staff.
import { FAMILIES } from '../data.mjs';
import { api } from '../lib/api.mjs';
import { signIn } from '../lib/cognito.mjs';
import { addDays, CURRENT_YEAR_START, date, iso, TODAY, weekdayOnOrAfter } from '../lib/dates.mjs';
import { ensureVaultLogin } from '../lib/secrets.mjs';
import { waitForMail } from '../lib/mailbox.mjs';

const family = (key) => FAMILIES.find((f) => f.key === key);
const parents = new Map();
async function asParent(key) {
  if (!parents.has(key)) {
    const f = family(key);
    const { accessToken } = await signIn({ kind: 'parent', username: f.email, vaultItem: f.vaultItem, email: f.email });
    parents.set(key, api(accessToken));
  }
  return parents.get(key);
}

/** Extra hours on sale at the two council nurseries this school year */
const PRODUCTS = [
  { key: 'meadowbankAfternoon', place: 'meadowbank', name: 'Extra afternoon', description: 'An afternoon session on top of a morning place', session: 'afternoons', linked: ['mornings'], price: 15 },
  { key: 'meadowbankMorning', place: 'meadowbank', name: 'Extra morning', description: 'A morning session on top of an afternoon place', session: 'mornings', linked: ['afternoons'], price: 15 },
  { key: 'riversideMorning', place: 'riverside', name: 'Extra morning', description: 'A morning session on top of an afternoon place', session: 'mornings', linked: ['afternoons'], price: 16.5 },
];

export async function seedExtraHours({ admin, state, log }) {
  const { ids } = state;
  const year = ids.years.elcCurrent;
  for (const place of ['meadowbank', 'riverside']) {
    const location = await admin.get(`/locations/${ids.nurseries[place]}`);
    const benhAvailability = (location.benhAvailability ?? []).map((b) => ({
      schoolYearId: String(b.schoolYearId ?? b.schoolYear?.id),
      schoolYearName: b.schoolYearName,
      schoolYearStartDate: b.schoolYearStartDate,
      enableBENHProducts: String(b.schoolYearId ?? b.schoolYear?.id) === year ? true : b.enableBENHProducts,
      benhAvailableFrom: String(b.schoolYearId ?? b.schoolYear?.id) === year ? iso(TODAY) : b.benhAvailableFrom,
    }));
    await admin.patch(`/locations/${ids.nurseries[place]}`, { benhAvailability });
  }

  // On sale to the end of July, inside the nursery year (which ends in August)
  const yearEnd = iso(date(CURRENT_YEAR_START + 1, 7, 31));
  ids.products = {};
  for (const p of PRODUCTS) {
    await admin.post('/products', {
      schoolYearId: year,
      locationId: ids.nurseries[p.place],
      name: p.name,
      description: p.description,
      availableFrom: iso(TODAY),
      availableTo: yearEnd,
      price: p.price,
      sessionId: ids.sessions[p.place].elcCurrent[p.session],
      linkedSessionTypes: p.linked.map((k) => ids.sessionTypes[k]),
      excludedDays: [],
      hasResourceAllocation: false,
    });
    const listed = await admin.get(`/products/locations/${ids.nurseries[p.place]}?schoolYearId=${year}`);
    const product = (Array.isArray(listed) ? listed : listed.docs ?? []).find(
      (x) => x.name === p.name && !Object.values(ids.products).includes(String(x.id ?? x._id)),
    );
    ids.products[p.key] = String(product.id ?? product._id);
  }
  await admin.post('/combination-rules', {
    name: 'Morning and afternoon together',
    description: 'Both extra sessions on the same day cost less',
    firstProduct: ids.products.meadowbankMorning,
    secondProduct: ids.products.meadowbankAfternoon,
    price: 2600,
    isActive: true,
    location: ids.nurseries.meadowbank,
    schoolYear: year,
  });
  log(`extra hours on at 2 nurseries; ${PRODUCTS.length} products and a combination price`);
}

/** Bookings by two parents, one paid in full, one part paid, and one booking cancelled by staff */
export async function seedBookings({ admin, state, log }) {
  const { ids } = state;
  const year = ids.years.elcCurrent;
  // Well past the 4 weeks a parent can cancel in, so the demo data still shows Cancel months later
  const from = weekdayOnOrAfter(addDays(TODAY, 84));

  async function book(familyKey, childKey, place, productKey, count) {
    const parent = await asParent(familyKey);
    const offered = await parent.post(`/extra-hours/children/${ids.children[childKey]}`, {
      locationsPerSchoolYear: [{ locationIds: [ids.nurseries[place]], schoolYearId: year }],
      from: iso(from),
      to: iso(addDays(from, 28)),
    });
    const list = Array.isArray(offered) ? offered : offered.items ?? offered.extraHours ?? [];
    // Offers name their product and nursery, not the product's id
    const product = PRODUCTS.find((p) => p.key === productKey);
    const picks = list
      .filter((h) => h.productName === product.name && String(h.location?.id) === ids.nurseries[place])
      .slice(0, count);
    if (picks.length < count) throw new Error(`Only ${picks.length} of ${count} extra hours on offer for ${childKey}`);
    const booked = await parent.post(`/bookings/children/${ids.children[childKey]}`, { extraHoursId: picks.map((h) => String(h.id ?? h._id)) });
    return Array.isArray(booked) ? booked : [booked];
  }

  const zara = await book('rahman', 'zara', 'meadowbank', 'meadowbankAfternoon', 4);
  const ruby = await book('mackenzie', 'ruby', 'riverside', 'riversideMorning', 2);

  // Ruby's paid in full by Tax-Free Childcare; Zara's part paid by Childcare Vouchers
  // (the demo council has no card-payment provider configured)
  await admin.post('/transactions', { type: 'PAYMENT', amount: 33, childId: ids.children.ruby, reference: 'TFC-482913', date: iso(TODAY), source: 'TAX_FREE_CHILD_CARE', isSendEmail: false });
  await admin.post('/transactions', { type: 'PAYMENT', amount: 30, childId: ids.children.zara, reference: 'CV-771204', date: iso(TODAY), source: 'CHILDCARE_VOUCHERS', isSendEmail: false });
  const cancel = zara.at(-1);
  if (cancel?.id ?? cancel?._id) await admin.post(`/bookings/${String(cancel.id ?? cancel._id)}/cancel`, {});
  log("extra hours booked for Zara (4, part paid, one cancelled) and Ruby (2, paid in full)");
}

/** Noah's place at the partner provider needs the council's funding: the request waits for them */
export async function seedFunding({ admin, state, log }) {
  await admin.post('/applications/funding-requests', { applicationIds: [state.ids.applications.noah], isSendEmail: false });
  log('a funding request waiting at Little Acorns Nursery');
}

/** Ella's grandmother becomes a trusted contact who can manage her applications */
export async function seedTrustedContacts({ state, log, organisationId }) {
  const { ids } = state;
  const f = FAMILIES.find((x) => x.trustedContact);
  const t = f.trustedContact;
  const email = `e2e+demo-trustee-${f.key}@e2e.admit.app`;
  const vaultItem = `Admit demo – trustee ${f.key}`;
  const password = ensureVaultLogin(vaultItem, { username: email, notes: `${t.firstName} ${t.lastName}, a trusted contact in the Admit demo council on dev. Made by admit-docs demo/seed.mjs.` });
  const childId = ids.children[f.children[0].key];
  const parent = await asParent(f.key);
  const invite = { firstName: t.firstName, lastName: t.lastName, email, relationship: t.relationship, permissions: ['MANAGE_APPLICATIONS'], childId };

  const since = new Date();
  const invitation = await parent.post('/invitations/trustee', invite);
  if (invitation) {
    // A new account signs up with the invitation's code, then the invite is sent again to link the child
    await waitForMail(email, { since }).catch(() => null);
    await api().post('/parents', { firstName: t.firstName, lastName: t.lastName, email, password, organisationId, code: String(invitation.id ?? invitation._id) });
    await signIn({ kind: 'parent', username: email, vaultItem, email });
    await parent.post('/invitations/trustee', invite);
  }
  log(`${t.firstName} ${t.lastName} is a trusted contact for ${f.children[0].firstName}`);
}

const CONVERSATIONS = [
  { family: 'rahman', child: 'zara', topic: 'buyExtraNurseryHours', title: "Changing Zara's extra afternoons",
    message: "Hello, could Zara's extra afternoon next month move from the Friday to the Thursday? Thank you, Aisha",
    reply: 'Hi Aisha, yes: cancel the Friday in Extra hours and book the Thursday instead. The Thursday still has space.', status: 'OPEN', assign: 'nursery' },
  { family: 'kelly', child: 'finn', topic: 'generalEnquiry', title: "Finn's place on the waiting list",
    message: 'How long is the waiting list at Meadowbank Nursery likely to be? We can be flexible on afternoons.',
    reply: 'Thank you for letting us know. We will look at afternoon places when the next round of offers goes out.', status: 'IN_PROGRESS', assign: 'officer' },
  { family: 'okafor', child: 'amara', topic: 'nurseryAndChildMinder', title: 'Start date for Amara',
    message: 'Amara has been offered a place at Riverside. When can she start?',
    reply: 'Amara can start on the first day of the August intake. The nursery will be in touch to arrange settling-in visits.', status: 'CLOSED', assign: 'officer' },
  { family: 'grant', child: 'lewis', topic: 'primaryAndSecondary', title: "Lewis's S1 application",
    message: 'We applied for Kirkbrae High School. When will we hear?', status: 'OPEN' },
];

export async function seedMessages({ admin, state, log }) {
  const { ids } = state;
  for (const c of CONVERSATIONS) {
    const parent = await asParent(c.family);
    const ticket = await parent.post('/messaging/ticket', { childId: ids.children[c.child], topic: c.topic, title: c.title, message: c.message });
    const id = String(ticket.id ?? ticket._id);
    if (c.reply) await admin.post(`/messaging/tickets/${id}/respond/staff`, { message: c.reply });
    if (c.assign) await admin.patch(`/messaging/tickets/${id}/assignee`, { assigneeId: ids.staff[c.assign] });
    if (c.status !== 'OPEN') await admin.post(`/messaging/tickets/${id}/status`, { status: c.status });
  }
  log(`${CONVERSATIONS.length} conversations: open, in progress and closed`);
}

