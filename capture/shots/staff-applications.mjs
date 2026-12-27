// Council staff pages about applications, children and families: screenshots: what each shot's fields mean is in capture/README.md.
// No step here saves anything: each stops at the dialog or form before the click that would.

/**
 * Picks the later of a list's two school years ("next year" in UPDATING.md), and waits for
 * `childName`'s row to show in it.
 */
async function nextSchoolYear(page, childName) {
  await page.getByRole('combobox', { name: 'School year' }).click();
  await page.getByRole('option').last().click();
  await page.getByRole('listbox').waitFor({ state: 'hidden' });
  await page.getByRole('row').filter({ hasText: childName }).first().waitFor();
  await page.waitForLoadState('networkidle');
}

/**
 * Opens an application's quick view from the list it is on, and waits for the parent it is
 * assigned to (it reads "No one" while that loads).
 */
async function openQuickView(page, childName, parentName) {
  await page.getByRole('row').filter({ hasText: childName }).first().click();
  await page.getByRole('heading', { name: childName }).waitFor();
  await page.getByRole('dialog').getByText(parentName).first().waitFor();
  await page.waitForLoadState('networkidle');
  // The section the row was opened from is lit for 1.6 seconds, then fades
  await page.waitForTimeout(2_000);
}

/** Opens a choice's status menu in the quick view. */
async function openChoiceStatusMenu(page) {
  await page.getByRole('button', { name: /^Status: .*Change status$/ }).first().click();
  await page.getByRole('menu').waitFor();
}

/** Ticks rows of a list, then opens Apply an action. */
async function applyAnAction(page, childNames) {
  for (const name of childNames) {
    await page.getByRole('row').filter({ hasText: name }).first().getByRole('checkbox').click();
  }
  await page.getByRole('button', { name: /Actions/ }).click();
  await page.getByRole('option', { name: 'Apply actions' }).click();
  await page.getByRole('dialog', { name: 'Apply an action' }).waitFor();
}

async function chooseAction(page, action) {
  await page.getByRole('dialog').getByRole('combobox', { name: 'Action' }).click();
  await page.getByRole('option', { name: action }).click();
}

/**
 * The matching dialog's "Test tools" show only outside production. Captures run Admit locally,
 * so they are hidden here to show the dialog as councils see it.
 */
async function hideTestTools(page) {
  await page
    .getByRole('dialog')
    .getByText('Test tools', { exact: true })
    .first()
    .evaluate((el) => {
      // The disclosure is the form's last item: remove it whole
      let item = el;
      while (item.parentElement && !item.parentElement.matches('.flex.flex-col.gap-4')) {
        item = item.parentElement;
      }
      item.remove();
    });
}

async function openNewApplicationMenu(page, item) {
  await page.getByRole('button', { name: 'New application' }).click();
  await page.getByRole('menuitem', { name: item }).click();
}

async function openChild(page, childName, parentName) {
  await page
    .getByRole('row')
    .filter({ hasText: childName })
    .filter({ hasText: parentName })
    .first()
    .getByRole('link', { name: childName })
    .click();
  await page.getByRole('heading', { level: 1, name: childName }).waitFor();
  await page.waitForLoadState('networkidle');
}

export const SHOTS = [
  // Sign in and two-factor authentication: the sign-in page, signed out
  {
    page: 'staff/sign-in',
    name: 'sign-in',
    as: 'readonly',
    path: '/overview',
    steps: async (page) => {
      await page.context().clearCookies();
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await page.goto(new URL('/auth/sign-in', page.url()).href);
      await page.getByRole('button', { name: 'Sign in' }).waitFor();
    },
  },

  // Overview
  {
    page: 'staff/overview',
    name: 'page',
    as: 'admin',
    path: '/overview',
  },

  // Find anything with Search
  {
    page: 'staff/find-anything-with-search',
    name: 'open',
    as: 'admin',
    path: '/overview',
    steps: async (page) => {
      await page.getByRole('button', { name: /^Search/ }).click();
      await page.getByRole('dialog').waitFor();
    },
    crop: '[role="dialog"]',
  },
  {
    page: 'staff/find-anything-with-search',
    name: 'child',
    as: 'admin',
    path: '/overview',
    steps: async (page) => {
      await page.getByRole('button', { name: /^Search/ }).click();
      await page.getByRole('dialog').waitFor();
      await page.keyboard.type('Ruby');
      await page.getByRole('option', { name: /Ruby Mackenzie/ }).waitFor();
    },
    crop: '[role="dialog"]',
  },

  // Tables
  {
    page: 'staff/tables',
    name: 'columns',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await page.getByRole('button', { name: 'Columns' }).click();
      await page.getByRole('menu').waitFor();
    },
    crop: 'main',
  },
  {
    page: 'staff/tables',
    name: 'layout',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await page.getByRole('button', { name: 'Layout' }).click();
      await page.getByRole('menu').waitFor();
    },
    crop: 'main',
  },
  {
    page: 'staff/tables',
    name: 'filters',
    as: 'admin',
    path: '/children',
    steps: async (page) => {
      await page.getByRole('button', { name: 'Filters' }).click();
      await page.getByRole('menu').waitFor();
    },
    crop: 'main',
  },

  // Applications lists
  {
    page: 'staff/applications-lists',
    name: 'elc',
    as: 'admin',
    path: '/applications',
    steps: (page) => nextSchoolYear(page, 'Leo Kowalska'),
  },
  {
    page: 'staff/applications-lists',
    name: 'primary',
    as: 'admin',
    path: '/applications-primary',
    steps: (page) => nextSchoolYear(page, 'Idris Rahman'),
    crop: 'main',
  },

  // The application quick view
  {
    page: 'staff/the-application-quick-view',
    name: 'leo',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await nextSchoolYear(page, 'Leo Kowalska');
      await openQuickView(page, 'Leo Kowalska', 'Olivia Kowalska');
    },
  },

  {
    page: 'staff/the-application-quick-view',
    name: 'documents',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await nextSchoolYear(page, 'Leo Kowalska');
      await openQuickView(page, 'Leo Kowalska', 'Olivia Kowalska');
      await page.getByRole('button', { name: /^Documents/ }).click();
      await page.getByRole('dialog', { name: 'Documents' }).getByText('Proof of address').waitFor();
      await page.waitForTimeout(800);
    },
    crop: 'internal:role=dialog[name="Documents"s]',
  },
  {
    page: 'staff/the-application-quick-view',
    name: 'transfer',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await openQuickView(page, 'Ruby Mackenzie', 'Tom Mackenzie');
      await page.getByRole('button', { name: 'Transfer', exact: true }).click();
      await page.getByRole('dialog', { name: 'Transfer to another nursery' }).waitFor();
      await page.waitForTimeout(800);
    },
  },

  // Statuses
  {
    page: 'staff/statuses',
    name: 'choice-menu',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await nextSchoolYear(page, 'Leo Kowalska');
      await openQuickView(page, 'Leo Kowalska', 'Olivia Kowalska');
      await openChoiceStatusMenu(page);
    },
    crop: '[role="menu"]',
  },

  // Matching and placing
  {
    page: 'staff/matching-and-placing',
    name: 'run-matching',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await nextSchoolYear(page, 'Leo Kowalska');
      await page.getByRole('button', { name: 'Run matching' }).click();
      await page.getByRole('dialog', { name: 'Run matching' }).waitFor();
      await hideTestTools(page);
    },
    crop: '[role="dialog"]',
  },
  {
    page: 'staff/matching-and-placing',
    name: 'advanced',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await nextSchoolYear(page, 'Leo Kowalska');
      await page.getByRole('button', { name: 'Run matching' }).click();
      const dialog = page.getByRole('dialog', { name: 'Run matching' });
      await dialog.waitFor();
      await hideTestTools(page);
      await dialog.getByRole('button', { name: 'Advanced settings' }).click();
      await dialog.getByText('All intakes').first().waitFor();
      await page.waitForTimeout(800);
    },
    crop: '[role="dialog"]',
  },
  {
    page: 'staff/matching-and-placing',
    name: 'place',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await nextSchoolYear(page, 'Leo Kowalska');
      await applyAnAction(page, ['Leo Kowalska']);
      await chooseAction(page, 'Placement decision');
      await page.getByRole('button', { name: 'Place 1 application' }).waitFor();
    },
    crop: '[role="dialog"]',
  },
  {
    page: 'staff/matching-and-placing',
    name: 'grant',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await nextSchoolYear(page, 'Leo Kowalska');
      await openQuickView(page, 'Amara Okafor', 'Chidi Okafor');
      await openChoiceStatusMenu(page);
      await page.getByRole('menuitemradio', { name: 'Granted' }).click();
      await page.getByText('Grant the place at Riverside Early Learning Centre?').waitFor();
    },
  },

  // Refusing a choice
  {
    page: 'staff/refusing-a-choice',
    name: 'reasons',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await nextSchoolYear(page, 'Leo Kowalska');
      await openQuickView(page, 'Leo Kowalska', 'Olivia Kowalska');
      await openChoiceStatusMenu(page);
      await page.getByRole('menuitemradio', { name: 'Placement rejected' }).click();
      const reasons = page.getByRole('dialog', { name: 'Reasons for refusal' });
      await reasons.getByRole('radio', { name: 'Standard' }).click();
      await reasons.getByRole('checkbox').first().waitFor();
    },
  },

  // Acting on several applications
  {
    page: 'staff/acting-on-several-applications',
    name: 'actions',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await nextSchoolYear(page, 'Leo Kowalska');
      for (const name of ['Finn Kelly', 'Leo Kowalska']) {
        await page.getByRole('row').filter({ hasText: name }).first().getByRole('checkbox').click();
      }
      await page.getByRole('button', { name: /Actions/ }).click();
      await page.getByRole('option', { name: 'Apply actions' }).waitFor();
    },
    crop: 'main',
  },
  {
    page: 'staff/acting-on-several-applications',
    name: 'rescore',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await nextSchoolYear(page, 'Leo Kowalska');
      await applyAnAction(page, ['Finn Kelly', 'Leo Kowalska']);
      await chooseAction(page, 'Rescore applications');
      await page.getByRole('button', { name: 'Rescore 2 applications' }).waitFor();
    },
    crop: '[role="dialog"]',
  },

  // Bulk upload
  {
    page: 'staff/bulk-upload',
    name: 'nursery',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await openNewApplicationMenu(page, 'Bulk upload');
      await page.getByRole('dialog', { name: 'Upload nursery applications' }).waitFor();
    },
    crop: '[role="dialog"]',
  },

  // Start an application for a family
  {
    page: 'staff/start-an-application-for-a-family',
    name: 'start',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await openNewApplicationMenu(page, 'Single application');
      await page.getByRole('dialog', { name: 'Start new application' }).waitFor();
    },
    crop: '[role="dialog"]',
  },
  {
    page: 'staff/start-an-application-for-a-family',
    name: 'existing-child',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await openNewApplicationMenu(page, 'Single application');
      await page.getByRole('button', { name: 'Existing child' }).click();
      await page.getByLabel('Birth certificate or passport number').waitFor();
      // The pointer is where the button was, over Continue
      await page.mouse.move(0, 0);
      await page.waitForTimeout(400);
    },
    crop: '[role="dialog"]',
  },
  {
    page: 'staff/start-an-application-for-a-family',
    name: 'new-child',
    as: 'admin',
    path: '/applications',
    steps: async (page) => {
      await openNewApplicationMenu(page, 'Single application');
      await page.getByRole('button', { name: 'New child' }).click();
      await page.getByRole('heading', { name: 'New application' }).waitFor();
    },
  },

  // Children
  {
    page: 'staff/children',
    name: 'list',
    as: 'admin',
    path: '/children',
    crop: 'main',
  },
  {
    page: 'staff/children',
    name: 'child',
    as: 'admin',
    path: '/children',
    steps: (page) => openChild(page, 'Zara Rahman', 'Aisha Rahman'),
  },
  {
    page: 'staff/children',
    name: 'access',
    as: 'admin',
    path: '/children',
    steps: async (page) => {
      await openChild(page, 'Ella Duncan', 'Kirsty Duncan');
      await page.getByText('Access', { exact: true }).filter({ visible: true }).first().click();
      await page.getByText('Parents and trustees').waitFor();
      await page.getByRole('row').filter({ hasText: 'Kirsty Duncan' }).waitFor();
    },
    crop: 'main',
  },

  {
    page: 'staff/children',
    name: 'change-school-year',
    as: 'admin',
    path: '/children',
    steps: async (page) => {
      await openChild(page, 'Layla Al-Sayed', 'Mohammed Al-Sayed');
      const row = page.getByRole('row').filter({ hasText: 'Draft' }).first();
      await row.getByRole('button').last().click();
      await page.getByRole('menuitem', { name: 'Change school year' }).click();
      const dialog = page.getByRole('dialog', { name: 'Change school year' });
      await dialog.getByRole('combobox', { name: 'Move to' }).click();
      await page.getByRole('option', { name: /^Nursery 2026-27/ }).click();
      await dialog.getByText('What changes').waitFor();
      await page.waitForTimeout(800);
    },
    crop: '[role="dialog"]',
  },

  // Acting for a parent
  {
    page: 'staff/acting-for-a-parent',
    name: 'delegate-access',
    as: 'admin',
    path: '/children',
    steps: async (page) => {
      await openChild(page, 'Ella Duncan', 'Kirsty Duncan');
      await page.getByText('Access', { exact: true }).filter({ visible: true }).first().click();
      await page.getByText('Parents and trustees').waitFor();
      await page.getByRole('row').filter({ hasText: 'Kirsty Duncan' }).getByRole('button').last().click();
      await page.getByRole('menuitem', { name: 'Delegate access' }).waitFor();
    },
    crop: 'main',
  },
];
