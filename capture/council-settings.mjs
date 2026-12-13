// Council settings a shot needs on: some of Admit's screens only show when the council has switched
// something on. A shot names them in `settings`, and the run switches them on in the demo council,
// as its Admin, then puts every one back as it was.
import { DEMO, DEMO_ADMIN } from '../demo/config.mjs';
import { api, organisationBySubdomain } from '../demo/lib/api.mjs';
import { signIn, staffUsername } from '../demo/lib/cognito.mjs';

/** Each setting's route, what switches it on, and its values now (to put back) */
const SETTINGS = {
  orderedWaitingLists: {
    path: 'waiting-list-settings',
    on: { isOrderedWaitingListEnabled: true, waitingListScope: 'ALL_HIGHER_CHOICES' },
    now: (council) => ({
      isOrderedWaitingListEnabled: council.isOrderedWaitingListEnabled,
      waitingListScope: council.waitingListScope,
    }),
  },
  bookingHold: {
    path: 'booking-hold',
    on: { isBookingHoldEnabled: true },
    now: (council) => ({ isBookingHoldEnabled: council.isBookingHoldEnabled }),
  },
};

let admin;
async function asAdmin(councilId) {
  if (!admin) {
    const { accessToken } = await signIn({
      kind: 'staff',
      username: staffUsername(councilId, DEMO_ADMIN.email),
      vaultItem: DEMO_ADMIN.vaultItem,
      email: DEMO_ADMIN.email,
    });
    admin = api(accessToken);
  }
  return admin;
}

/** Runs `work` with the named settings on, and puts them back whether or not it worked */
export async function withCouncilSettings(names, work) {
  if (!names.length) return work();
  const council = await organisationBySubdomain(DEMO.subdomain);
  const client = await asAdmin(council.id);
  const changed = [];
  try {
    for (const name of names) {
      const setting = SETTINGS[name];
      if (!setting) throw new Error(`No council setting called "${name}"`);
      changed.push([setting, setting.now(council)]);
      await client.patch(`/organisations/${council.id}/${setting.path}`, setting.on);
    }
    return await work();
  } finally {
    for (const [setting, before] of changed) {
      await client.patch(`/organisations/${council.id}/${setting.path}`, before);
    }
  }
}
