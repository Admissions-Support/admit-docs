// Council staff pages about locations, extra hours, messaging, reports, users and settings: screenshots.
// What each shot's fields mean is in capture/README.md.
// No step here saves anything, except where its `after` puts it back: each stops at the form or
// dialog before the click that would.

/** A link or tab by its name: the location, settings and platform users pages use both */
function tab(page, name) {
  return page.getByRole('tab', { name, exact: true }).or(page.getByRole('link', { name, exact: true })).first();
}

/** Opens a location from the Locations list, then one of its tabs */
async function openLocation(page, locationName, tabName) {
  // Its row's Area or Location type cell opens it (the name holds a copy button too)
  await page.getByRole('row').filter({ hasText: locationName }).getByRole('cell').nth(1).click();
  await page.getByRole('heading', { level: 1, name: locationName }).waitFor();
  if (tabName) await tab(page, tabName).click();
  await page.waitForLoadState('networkidle');
}

/** A location's Purchase Extra Hours tab, then one of its own tabs */
async function openExtraHours(page, locationName, subTab) {
  await openLocation(page, locationName, 'Purchase Extra Hours');
  await tab(page, subTab).click();
  await page.waitForLoadState('networkidle');
}

/** Opens a row of a list by its text, and waits for what it opens */
async function openRow(page, text) {
  await page.getByRole('row').filter({ hasText: text }).first().click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);
}

/** The school year Finn Kelly is waiting for, and the row to wait for */
async function waitingListYear(page, rowText) {
  const year = page.getByRole('combobox', { name: 'School year' });
  await year.waitFor();
  if (!(await year.textContent())?.includes('Nursery 2027-28')) {
    await year.click();
    await page.getByRole('option', { name: /Nursery 2027-28/ }).click();
    await page.getByRole('listbox').waitFor({ state: 'hidden' });
  }
  await page.getByRole('row').filter({ hasText: rowText }).first().waitFor();
  await page.waitForLoadState('networkidle');
}

async function openMeadowbankWaitingList(page) {
  await page.goto(new URL('/waiting-lists', page.url()).href);
  await waitingListYear(page, 'Meadowbank Nursery');
  await page.getByRole('row').filter({ hasText: 'Meadowbank Nursery' }).getByRole('link', { name: 'Meadowbank Nursery' }).click();
  await page.waitForURL(/\/locations\/[^/]+\/waiting-list/);
  await waitingListYear(page, 'Finn Kelly');
}

async function waitForDialog(page) {
  await page.getByRole('dialog').last().waitFor();
  await page.waitForLoadState('networkidle');
  // Dialogs and side panels slide in: let them settle
  await page.waitForTimeout(800);
}

export const SHOTS = [
  // Locations
  {
    page: 'staff/locations',
    name: 'list',
    as: 'admin',
    path: '/locations',
    crop: 'main',
  },
  {
    page: 'staff/locations',
    name: 'overview',
    as: 'admin',
    path: '/locations',
    steps: (page) => openLocation(page, 'Riverside Early Learning Centre'),
    crop: 'main',
  },
  {
    page: 'staff/locations',
    name: 'capacity',
    as: 'admin',
    path: '/locations',
    steps: async (page) => {
      await openLocation(page, 'Meadowbank Nursery', 'Capacity');
      await page.getByText('Max physical capacity').first().waitFor();
    },
    crop: 'main',
  },
  {
    page: 'staff/locations',
    name: 'resources',
    as: 'admin',
    path: '/locations',
    steps: (page) => openLocation(page, 'Meadowbank Nursery', 'Resource'),
    crop: 'main',
  },
  {
    page: 'staff/locations',
    name: 'add-non-operating-day',
    as: 'admin',
    path: '/locations',
    steps: async (page) => {
      await openLocation(page, 'Meadowbank Nursery', 'Non-Operating Days');
      await page.getByRole('button', { name: 'Add non-operating day' }).click();
      await waitForDialog(page);
    },
    crop: '[role=dialog]',
  },

  // Extra hours
  {
    page: 'staff/extra-hours',
    name: 'products',
    as: 'admin',
    path: '/locations',
    steps: async (page) => {
      await openExtraHours(page, 'Meadowbank Nursery', 'Products');
      await page.getByRole('row').filter({ hasText: 'Extra afternoon' }).waitFor();
    },
    crop: 'main',
  },
  {
    page: 'staff/extra-hours',
    name: 'update-price',
    as: 'admin',
    path: '/locations',
    steps: async (page) => {
      await openExtraHours(page, 'Meadowbank Nursery', 'Products');
      await page.getByRole('row').filter({ hasText: 'Extra morning' }).getByRole('button', { name: 'Change price' }).click();
      await waitForDialog(page);
    },
    crop: '[role=dialog]',
  },
  {
    page: 'staff/extra-hours',
    name: 'combination-rules',
    as: 'admin',
    path: '/locations',
    steps: async (page) => {
      await openExtraHours(page, 'Meadowbank Nursery', 'Combination Rules');
      await page.getByRole('row').filter({ hasText: 'Morning and afternoon together' }).waitFor();
    },
    crop: 'main',
  },
  {
    page: 'staff/extra-hours',
    name: 'bookings',
    as: 'admin',
    path: '/extra-hours-bookings',
    crop: 'main',
  },
  {
    page: 'staff/extra-hours',
    name: 'child-bookings',
    as: 'admin',
    path: '/extra-hours-bookings',
    steps: async (page) => {
      await openRow(page, 'Ruby Mackenzie');
      await page.getByRole('heading', { level: 1, name: /Ruby Mackenzie/ }).waitFor();
      await page.getByText('Bookings', { exact: true }).scrollIntoViewIfNeeded();
    },
    // The bookings only: the payment methods above them carry one council's own wording
    crop: 'xpath=//*[normalize-space(text())="Bookings"]/ancestor::*[.//table][1]',
  },
  {
    page: 'staff/extra-hours',
    name: 'record-transaction',
    as: 'admin',
    path: '/extra-hours-bookings',
    steps: async (page) => {
      await openRow(page, 'Ruby Mackenzie');
      await page.getByRole('button', { name: 'Record transaction' }).click();
      await waitForDialog(page);
    },
    crop: '[role=dialog]',
  },

  // Messaging
  {
    page: 'staff/messaging',
    name: 'list',
    as: 'admin',
    path: '/messaging',
    crop: 'main',
  },
  {
    page: 'staff/messaging',
    name: 'conversation',
    as: 'admin',
    path: '/messaging',
    steps: async (page) => {
      await openRow(page, "Finn's place on the waiting list");
      await page.getByRole('heading', { level: 1, name: /Finn's place on the waiting list/ }).waitFor();
    },
    crop: 'main',
  },
  {
    page: 'staff/messaging',
    name: 'new-message',
    as: 'admin',
    path: '/messaging',
    steps: async (page) => {
      await page.getByRole('button', { name: 'New message' }).or(page.getByRole('link', { name: 'New message' })).first().click();
      await page.getByRole('heading', { level: 1, name: 'New message' }).waitFor();
    },
    crop: 'main',
  },

  // Reports
  {
    page: 'staff/reports',
    name: 'list',
    as: 'admin',
    path: '/reporting',
    crop: 'main',
  },
  {
    page: 'staff/reports',
    name: 'applications-by-location',
    as: 'admin',
    path: '/reporting',
    steps: async (page) => {
      await openRow(page, 'Nursery Applications by Location');
      await page.getByRole('heading', { level: 1, name: 'Nursery Applications by Location' }).waitFor();
      await page.getByRole('combobox', { name: 'School year' }).click();
      await page.getByRole('option').last().click();
      await page.getByRole('button', { name: 'Run report' }).click();
      await page.getByRole('button', { name: 'Export to CSV' }).waitFor({ timeout: 30_000 });
    },
    crop: 'main',
  },

  // Query Builder
  {
    page: 'staff/query-builder',
    name: 'results',
    as: 'admin',
    path: '/reporting',
    viewport: 'tall', // the heading and every result in one picture
    steps: async (page) => {
      // The sentence is a beta that is off in production: switched off in this shot's browser too
      await page.evaluate(() => localStorage.setItem('admit-beta-features', '{"reportSentence":false}'));
      await page.reload();
      await page.getByRole('button', { name: 'Launch query builder' }).or(page.getByRole('link', { name: 'Launch query builder' })).first().click();
      await page.getByRole('heading', { level: 1, name: 'Query Builder' }).waitFor();
      await page.getByRole('combobox', { name: 'Data source' }).click();
      await page.getByRole('option', { name: /^Applications/ }).first().click();
      const conditions = page.locator('main').getByRole('combobox');
      await conditions.nth(2).click();
      await page.getByRole('option', { name: 'School year', exact: true }).click();
      await conditions.nth(3).click();
      await page.getByRole('option').last().click();
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: /Run query/ }).click();
      await page.getByRole('columnheader', { name: 'Child first name' }).waitFor({ timeout: 30_000 });
      // Running the query scrolls down to the results: back to the top, from the page's empty margin
      await page.mouse.move(264, 500);
      await page.mouse.wheel(0, -2000);
      await page.waitForTimeout(500);
    },
    crop: 'main',
  },
  {
    page: 'staff/query-builder',
    name: 'save-template',
    as: 'admin',
    path: '/reporting/query-builder/new',
    steps: async (page) => {
      await page.getByRole('tab', { name: 'Step by step' }).click();
      await page.getByRole('combobox', { name: 'Data source' }).click();
      await page.getByRole('option', { name: /^Applications/ }).first().click();
      await page.getByRole('button', { name: 'Save template' }).click();
      await waitForDialog(page);
      await page.getByRole('dialog').getByRole('textbox').first().fill('Nursery applications next year');
    },
    crop: '[role=dialog]',
  },

  // Platform users
  {
    page: 'staff/platform-users',
    name: 'users',
    as: 'admin',
    path: '/platform-users/users',
    crop: 'main',
  },
  {
    page: 'staff/platform-users',
    name: 'edit-user',
    as: 'admin',
    path: '/platform-users/users',
    steps: async (page) => {
      await openRow(page, 'Hannah Brodie');
      await waitForDialog(page);
    },
    crop: '[role=dialog]',
  },
  {
    page: 'staff/platform-users',
    name: 'invite',
    as: 'admin',
    path: '/platform-users/users',
    steps: async (page) => {
      await page.getByRole('button', { name: 'Invite user' }).or(page.getByRole('link', { name: 'Invite user' })).first().click();
      await waitForDialog(page);
    },
    crop: '[role=dialog]',
  },

  // Waiting lists (the council's "Use ordered waiting lists" is on for these shots only)
  {
    page: 'staff/waiting-lists',
    name: 'council',
    as: 'admin',
    path: '/waiting-lists',
    settings: ['orderedWaitingLists'],
    steps: (page) => waitingListYear(page, 'Meadowbank Nursery'),
    crop: 'main',
  },
  {
    page: 'staff/waiting-lists',
    name: 'children',
    as: 'admin',
    path: '/waiting-lists',
    settings: ['orderedWaitingLists'],
    steps: async (page) => {
      await waitingListYear(page, 'Meadowbank Nursery');
      await tab(page, 'Children').click();
      await page.getByRole('row').filter({ hasText: 'Finn Kelly' }).first().waitFor();
      await page.waitForTimeout(800);
    },
    crop: 'main',
  },
  {
    page: 'staff/waiting-lists',
    name: 'location',
    as: 'admin',
    path: '/waiting-lists',
    settings: ['orderedWaitingLists'],
    steps: openMeadowbankWaitingList,
    crop: 'main',
  },
  {
    page: 'staff/waiting-lists',
    name: 'why-here',
    as: 'admin',
    path: '/waiting-lists',
    settings: ['orderedWaitingLists'],
    steps: async (page) => {
      await openMeadowbankWaitingList(page);
      await page.getByRole('row').filter({ hasText: 'Finn Kelly' }).getByRole('button', { name: 'Why here?' }).click();
      await page.getByText('Fixed tie-break:').first().waitFor();
      await page.waitForTimeout(800);
    },
    crop: 'main',
  },
  {
    page: 'staff/waiting-lists',
    name: 'accept',
    as: 'admin',
    path: '/waiting-lists',
    settings: ['orderedWaitingLists'],
    steps: async (page) => {
      await openMeadowbankWaitingList(page);
      const finn = page.getByRole('row').filter({ hasText: 'Finn Kelly' });
      await finn.getByRole('button', { name: 'Offer place' }).click();
      await finn.getByRole('button', { name: 'Accept' }).click();
      await page.getByRole('button', { name: 'Confirm placement' }).waitFor();
      await page.waitForTimeout(800);
    },
    // The offer is taken back, so Finn is waiting again
    after: async (page) => {
      await openMeadowbankWaitingList(page);
      const finn = page.getByRole('row').filter({ hasText: 'Finn Kelly' });
      await finn.getByRole('button', { name: /^Open actions menu for/ }).click();
      await page.getByRole('menuitem', { name: 'Cancel offer' }).click();
      await finn.getByRole('button', { name: 'Offer place' }).waitFor();
    },
    crop: ':is([role=dialog], [role=alertdialog])',
  },

  // Settings
  {
    page: 'staff/Settings/organisation-details-and-branding',
    name: 'brand',
    as: 'admin',
    path: '/settings/organisation-details',
    steps: async (page) => {
      await page.getByText('Brand colour', { exact: true }).scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
    },
  },
  {
    page: 'staff/Settings/organisation-details-and-branding',
    name: 'switches',
    as: 'admin',
    path: '/settings/organisation-details',
    steps: async (page) => {
      const first = page.getByRole('switch', { name: /Buy extra nursery hours/i });
      await first.waitFor();
      await first.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      // Down to the top of the page, so the notice periods below it show too. Scrolling with the
      // wheel moves the page's own content only; block: 'start' also pushes its top bar away.
      await page.mouse.move(500, 400);
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(500);
    },
  },
  {
    page: 'staff/Settings/organisation-details-and-branding',
    name: 'extra-hours-off',
    as: 'admin',
    path: '/settings/organisation-details',
    steps: async (page) => {
      await page.getByRole('switch', { name: /Buy extra nursery hours/i }).click();
      await page.getByRole('alertdialog').waitFor();
      await page.waitForTimeout(800);
    },
    crop: '[role=alertdialog]',
  },
  {
    page: 'staff/Settings/catchment-areas',
    name: 'upload',
    as: 'admin',
    path: '/settings/catchment-areas',
    crop: 'main',
  },
  {
    page: 'staff/Settings/week-models',
    name: 'edit',
    as: 'admin',
    path: '/settings/week-models',
    steps: async (page) => {
      await openRow(page, '38 weeks');
      await waitForDialog(page);
    },
  },
  {
    page: 'staff/Settings/school-years',
    name: 'list',
    as: 'admin',
    path: '/settings/terms/elc',
    crop: 'main',
  },
  {
    page: 'staff/Settings/school-years',
    name: 'copy',
    as: 'admin',
    path: '/settings/terms/elc',
    steps: async (page) => {
      await page.getByRole('button', { name: 'Add school year' }).click();
      await waitForDialog(page);
    },
    crop: '[role=dialog]',
  },
  {
    page: 'staff/Settings/school-years',
    name: 'intake',
    as: 'admin',
    path: '/settings/terms/elc',
    steps: async (page) => {
      await openRow(page, 'Nursery 2026-27');
      await page.getByRole('heading', { level: 1, name: 'Edit School Year (ELC)' }).waitFor();
      await page.getByText('Intake name').first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
    },
  },
  {
    page: 'staff/Settings/session-types',
    name: 'edit',
    as: 'admin',
    path: '/settings/session-types',
    steps: async (page) => {
      await openRow(page, 'Mornings');
      await page.getByRole('heading', { level: 1, name: 'Edit Session Type' }).waitFor();
    },
  },
  {
    page: 'staff/Settings/ratios',
    name: 'edit',
    as: 'admin',
    path: '/settings/ratios',
    steps: async (page) => {
      await openRow(page, '3 to 5 year olds');
      await waitForDialog(page);
    },
  },
  {
    page: 'staff/Settings/location-grouping',
    name: 'list',
    as: 'admin',
    path: '/settings/location-grouping',
    crop: 'main',
  },
  {
    page: 'staff/Settings/cohorts',
    name: 'edit',
    as: 'admin',
    path: '/settings/cohorts',
    steps: async (page) => {
      await openRow(page, '2 year olds');
      await waitForDialog(page);
    },
  },
  {
    page: 'staff/Settings/application-forms',
    name: 'list',
    as: 'admin',
    path: '/settings/application-templates',
    crop: 'main',
  },
  {
    page: 'staff/Settings/application-forms',
    name: 'help',
    as: 'admin',
    path: '/settings/application-templates',
    steps: async (page) => {
      await openRow(page, 'Nursery application');
      await tab(page, 'Questions').click();
      await page.getByText('Help with each question').first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(500);
    },
    crop: 'main',
  },
  {
    page: 'staff/Settings/application-forms',
    name: 'documents',
    as: 'admin',
    path: '/settings/application-templates',
    steps: async (page) => {
      await openRow(page, 'Nursery application');
      await tab(page, 'Questions').click();
      await page.getByRole('navigation', { name: 'Question categories' }).getByRole('button', { name: 'Documents' }).click();
      await page.getByRole('radiogroup', { name: 'Proof of address' }).waitFor();
      await page.waitForTimeout(500);
    },
    crop: 'main',
  },
  {
    page: 'staff/Settings/application-forms',
    name: 'matching-criteria',
    as: 'admin',
    path: '/settings/application-templates',
    steps: async (page) => {
      await openRow(page, 'Nursery application');
      await tab(page, 'Matching Criteria').click();
      await page.getByText('Adjust weighting').waitFor();
      await page.waitForLoadState('networkidle');
    },
    crop: 'main',
  },
  {
    page: 'staff/Settings/application-tags',
    name: 'list',
    as: 'admin',
    path: '/settings/application-tags',
    crop: 'main',
  },
  {
    page: 'staff/Settings/refusal-reasons',
    name: 'list',
    as: 'admin',
    path: '/settings/refusal-reasons',
    crop: 'main',
  },
  {
    page: 'staff/Settings/emails',
    name: 'list',
    as: 'admin',
    path: '/settings/emails',
    crop: 'main',
  },
  {
    page: 'staff/Settings/emails',
    name: 'edit',
    as: 'admin',
    path: '/settings/emails',
    steps: async (page) => {
      await page.getByRole('link', { name: 'Booking confirmation' }).first().click();
      await page.getByRole('link', { name: 'Edit', exact: true }).click();
      await page.getByRole('heading', { level: 1, name: 'Edit: Booking confirmation' }).waitFor();
      await page.waitForLoadState('networkidle');
    },
    crop: 'main',
  },
];
