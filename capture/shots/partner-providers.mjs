// Partner provider pages' screenshots: what each shot's fields mean is in capture/README.md.

/**
 * Admit shows the partner provider screens only to a user group named exactly "Partner Provider"
 * (PartnerProviderGuard in admit-web, and the backend reads the same name). The demo council's
 * group is called "Partner provider" (demo/data.mjs), so Priya Nair gets the council's screens.
 * Until the seed names the group as Admit expects, these shots rename it in the browser's copy of
 * the signed-in user, and nothing else: every row shown comes from dev as it is, and nothing is
 * saved. Once the seed is fixed this does nothing, and can be removed.
 */
async function asPartnerProvider(page) {
  await page.route(/\/users\/me$/, async (route) => {
    const response = await route.fetch();
    const user = await response.json();
    if (user.role) user.role.name = 'Partner Provider';
    await route.fulfill({ response, json: user });
  });
  // The app paints from its saved copy of the signed-in user before it asks again: start fresh
  await page.addInitScript(() => localStorage.removeItem('admit-query-cache'));
  // Home sends a partner provider on to their nursery's funding list
  await page.goto(new URL('/', page.url()).href);
  await page.getByRole('tab', { name: 'Funding list' }).waitFor();
  await page.getByRole('row', { name: /Noah Johnston/ }).waitFor();
  await page.waitForLoadState('networkidle');
}

const GUIDE = 'partner-providers/partner-provider-guide';

export const SHOTS = [
  {
    page: GUIDE,
    name: 'funding-list',
    as: 'partner',
    path: '/',
    steps: asPartnerProvider,
  },
  {
    page: GUIDE,
    name: 'accept',
    as: 'partner',
    path: '/',
    crop: '[role="alertdialog"]',
    steps: async (page) => {
      await asPartnerProvider(page);
      // Opens the dialog that asks first; the shot stops before its Accept
      await page.getByRole('row', { name: /Noah Johnston/ }).getByRole('button', { name: 'Accept', exact: true }).click();
      await page.getByRole('alertdialog', { name: /Accept funded hours for Noah Johnston/ }).waitFor();
      await page.waitForTimeout(500);
    },
  },
  {
    page: GUIDE,
    name: 'reject',
    as: 'partner',
    path: '/',
    crop: '[role="dialog"]',
    steps: async (page) => {
      await asPartnerProvider(page);
      await page.getByRole('row', { name: /Noah Johnston/ }).getByRole('button', { name: 'Reject', exact: true }).click();
      const dialog = page.getByRole('dialog', { name: /Reject funded hours for Noah Johnston/ });
      await dialog.waitFor();
      // The reason filled in; the shot stops before Reject request
      await dialog.getByLabel('Why are you rejecting it?').fill('There is no space on Mondays and Tuesdays, the days asked for.');
      await page.waitForTimeout(500);
    },
  },
  {
    page: GUIDE,
    name: 'location-details',
    as: 'partner',
    path: '/',
    crop: 'main',
    steps: async (page) => {
      await asPartnerProvider(page);
      await page.getByRole('tab', { name: 'Location details' }).click();
      await page.getByText('Your registration numbers and how the council contacts you').waitFor();
      // The Operation rows load after the Overview
      await page.getByText('Max physical capacity (building)').waitFor();
      await page.waitForLoadState('networkidle');
    },
  },
  {
    page: GUIDE,
    name: 'non-operating-days',
    as: 'partner',
    path: '/',
    crop: 'main',
    steps: async (page) => {
      await asPartnerProvider(page);
      await page.getByRole('tab', { name: 'Non-operating days' }).click();
      await page.getByRole('button', { name: 'Add non-operating day' }).waitFor();
      await page.waitForLoadState('networkidle');
    },
  },
  {
    page: GUIDE,
    name: 'add-non-operating-day',
    as: 'partner',
    path: '/',
    crop: '[role="dialog"]',
    steps: async (page) => {
      await asPartnerProvider(page);
      await page.getByRole('tab', { name: 'Non-operating days' }).click();
      await page.getByRole('button', { name: 'Add non-operating day' }).click();
      const dialog = page.getByRole('dialog', { name: 'Add non-operating day' });
      await dialog.waitFor();
      // Filled in; the shot stops before Save
      await dialog.getByLabel('Name').fill('In-service day');
      await page.waitForTimeout(500);
    },
  },
];
