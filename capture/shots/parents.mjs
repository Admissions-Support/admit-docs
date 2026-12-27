// Parent and carer pages' screenshots: what each shot's fields mean is in capture/README.md.
// No step saves anything: dialogs and forms are shot open, before the button that would send them.

/** The tabs at the top of a parent page that pick which child it is about */
async function chooseChild(page, name) {
  const list = page.getByRole('combobox', { name: 'Choose a child' });
  await list.click();
  await page.getByRole('option', { name }).click();
  await list.filter({ hasText: name }).waitFor();
  // The page's title or its line under it names the child once their page has loaded
  await page.waitForFunction(
    (n) => (document.querySelector('main')?.innerText ?? '').slice(0, 400).match(new RegExp(`${n}’s|for ${n}\\.`)),
    name,
  );
  // Grey placeholders stand in for the page until it has loaded; its sidebar comes with it. The
  // child's details have Help there, the other pages Related
  await page.getByRole('region', { name: 'Related' }).or(page.getByRole('region', { name: 'Help' })).first().waitFor();
  await page.waitForLoadState('networkidle');
}

/** Ticks the first two sessions in the list of sessions to book (nothing is booked) */
async function chooseFirstSessions(page) {
  const sessions = page.getByRole('checkbox', { name: /\d\d:\d\d - \d\d:\d\d/ }).filter({ visible: true });
  await sessions.nth(0).check();
  await sessions.nth(1).check();
}

/** Gives back every place held in the basket, if there are any */
async function emptyBasket(page) {
  const empty = page.getByRole('button', { name: 'Empty basket' }).filter({ visible: true }).first();
  if (!(await empty.isVisible())) return;
  await empty.click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Empty basket' }).click();
  await empty.waitFor({ state: 'hidden' });
}

/** Layla's draft application, at the step it continues from, once that step's questions show */
async function openLaylasDraft(page) {
  await page.getByRole('button', { name: /^Continue application for Layla/ }).click();
  await page.getByRole('textbox', { name: 'First name*' }).waitFor();
  // The pointer is where the button was: over a box here, which shades it
  await page.mouse.move(0, 0);
  await page.waitForTimeout(400);
}

/**
 * The sign-in pages as someone who isn't signed in yet. The capture signs every shot in, so this
 * forgets the sign-in in this shot's browser only (the account's saved session isn't touched),
 * then opens the page.
 */
async function signedOut(page, path) {
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('CognitoIdentityServiceProvider')) localStorage.removeItem(key);
    }
  });
  await page.goto(new URL(path, page.url()).href);
  await page.getByRole('heading', { level: 1, name: 'Welcome' }).waitFor();
}

const region = (name) => `internal:role=region[name="${name}"s]`;
const DIALOG = 'internal:role=dialog';
const ALERT_DIALOG = 'internal:role=alertdialog';

export const SHOTS = [
  // Create an account and sign in
  {
    page: 'parents/create-an-account',
    name: 'sign-in',
    as: 'trustee:duncan',
    path: '/',
    steps: async (page) => {
      await signedOut(page, '/auth/sign-in');
      await page.getByRole('button', { name: 'Sign in', exact: true }).waitFor();
    },
  },
  {
    page: 'parents/create-an-account',
    name: 'choose',
    as: 'trustee:duncan',
    path: '/',
    steps: async (page) => {
      await signedOut(page, '/auth/create-account');
      await page.getByRole('button', { name: 'Create an account with email' }).waitFor();
    },
  },
  {
    page: 'parents/create-an-account',
    name: 'form',
    as: 'trustee:duncan',
    path: '/',
    viewport: 'phone',
    steps: async (page) => {
      await signedOut(page, '/auth/create-account');
      await page.getByRole('button', { name: 'Create an account with email' }).click();
      await page.getByRole('heading', { name: 'Create an account', exact: true }).waitFor();
      await page.getByRole('heading', { name: 'Create an account', exact: true }).scrollIntoViewIfNeeded();
      // Cloudflare draws Verify you are human in a frame of its own, and its tick box comes last
      await page.locator('[name="cf-turnstile-response"]').waitFor({ state: 'attached' });
      await page.waitForTimeout(4_000);
    },
  },

  // Two-factor authentication
  {
    page: 'parents/two-factor-authentication',
    name: 'ways',
    as: 'parent:rahman',
    path: '/parent/overview',
    crop: region('Two-factor authentication'),
  },
  {
    page: 'parents/two-factor-authentication',
    name: 'email',
    as: 'parent:rahman',
    path: '/parent/overview',
    steps: async (page) => {
      await page.getByRole('radio', { name: /^Email/ }).click();
      await page.getByRole('button', { name: 'Enable email 2FA' }).waitFor();
    },
    crop: region('Two-factor authentication'),
  },

  // Your account
  {
    page: 'parents/your-account',
    name: 'page',
    as: 'parent:rahman',
    path: '/parent/overview',
  },
  {
    page: 'parents/your-account',
    name: 'password',
    as: 'parent:rahman',
    path: '/parent/overview',
    steps: async (page) => {
      await page.getByRole('button', { name: 'Change password' }).filter({ visible: true }).first().click();
      await page.getByRole('textbox', { name: 'Current password' }).waitFor();
    },
    crop: region('Your details'),
  },

  // Home
  {
    page: 'parents/home',
    name: 'page',
    as: 'parent:rahman',
    path: '/',
  },
  {
    page: 'parents/home',
    name: 'phone',
    as: 'parent:rahman',
    path: '/',
    viewport: 'phone',
    // Putting the What's new card away leaves the page part way down
    steps: (page) => page.evaluate(() => window.scrollTo(0, 0)),
  },

  // Add a child
  {
    page: 'parents/add-a-child',
    name: 'form',
    as: 'parent:rahman',
    path: '/children/add',
  },

  // Your child's details
  {
    page: 'parents/your-childs-details',
    name: 'page',
    as: 'parent:rahman',
    path: '/children/overview',
    steps: async (page) => {
      await chooseChild(page, 'Zara');
      await page.getByRole('region', { name: 'Applications' }).getByRole('heading', { level: 3 }).waitFor();
    },
  },

  // Apply for a place
  {
    page: 'parents/apply-for-a-place',
    name: 'eligibility',
    as: 'parent:duncan',
    path: '/applications',
    steps: async (page) => {
      await page.getByRole('button', { name: 'Start a new application for Ella' }).first().click();
      // Ella has an application for this school year; this one is for the next
      await page.getByRole('button', { name: 'Start a separate application' }).click();
      await page.getByRole('combobox', { name: 'School year' }).click();
      await page.getByRole('option', { name: /Nursery 2027-28/ }).click();
      await page.getByRole('button', { name: 'Check eligibility' }).click();
      await page.getByRole('button', { name: 'Continue with application' }).waitFor();
    },
  },
  {
    page: 'parents/apply-for-a-place',
    name: 'steps',
    as: 'parent:alsayed',
    path: '/applications',
    steps: openLaylasDraft,
  },
  {
    page: 'parents/apply-for-a-place',
    name: 'choices',
    as: 'parent:alsayed',
    path: '/applications',
    steps: async (page) => {
      await openLaylasDraft(page);
      await page.getByRole('link', { name: /Placement preferences/ }).first().click();
      await page.getByRole('list', { name: 'Your choices, in order' }).getByText('Mornings').waitFor();
      await page.getByRole('heading', { name: 'Your nursery choices' }).scrollIntoViewIfNeeded();
    },
  },
  {
    page: 'parents/apply-for-a-place',
    name: 'phone',
    as: 'parent:alsayed',
    path: '/applications',
    viewport: 'phone',
    steps: openLaylasDraft,
  },
  {
    page: 'parents/apply-for-a-place',
    name: 'check-your-answers',
    as: 'parent:alsayed',
    path: '/applications',
    steps: async (page) => {
      await openLaylasDraft(page);
      await page.getByRole('link', { name: /Check your answers/ }).first().click();
      await page.getByRole('button', { name: 'Submit application' }).waitFor();
      await page.waitForTimeout(800);
    },
  },

  // After you apply
  {
    page: 'parents/after-you-apply',
    name: 'processing',
    as: 'parent:rahman',
    path: '/applications',
    steps: (page) => chooseChild(page, 'Idris'),
    crop: region('Current applications'),
  },
  {
    page: 'parents/after-you-apply',
    name: 'granted',
    as: 'parent:rahman',
    path: '/applications',
    steps: async (page) => {
      await chooseChild(page, 'Zara');
      // The place's sessions load after the card
      await page.getByRole('region', { name: 'Current applications' }).getByText('Mornings').waitFor();
    },
    crop: region('Current applications'),
  },
  {
    page: 'parents/after-you-apply',
    name: 'placement-details',
    as: 'parent:rahman',
    path: '/applications',
    steps: async (page) => {
      await chooseChild(page, 'Zara');
      await page.getByRole('button', { name: /^Placement details for Zara’s/ }).click();
      await page.getByRole('dialog', { name: 'Placement details' }).getByText('Session times').waitFor();
    },
    crop: DIALOG,
  },
  {
    page: 'parents/after-you-apply',
    name: 'withdraw',
    as: 'parent:rahman',
    path: '/applications',
    steps: async (page) => {
      await chooseChild(page, 'Idris');
      await page.getByRole('button', { name: /^Withdraw Idris’s/ }).click();
      await page.getByRole('button', { name: 'Withdraw application' }).waitFor();
    },
    crop: ALERT_DIALOG,
  },

  // Trusted contacts
  {
    page: 'parents/trusted-contacts',
    name: 'list',
    as: 'parent:duncan',
    path: '/children/overview',
    crop: region('Trusted contacts'),
  },
  {
    page: 'parents/trusted-contacts',
    name: 'add',
    as: 'parent:duncan',
    path: '/children/overview',
    steps: async (page) => {
      await page.getByRole('button', { name: 'Add a trusted contact' }).click();
      await page.getByRole('button', { name: 'Invite trusted contact' }).waitFor();
    },
    crop: DIALOG,
  },
  {
    page: 'parents/trusted-contacts',
    name: 'change',
    as: 'parent:duncan',
    path: '/children/overview',
    steps: async (page) => {
      await page.getByRole('button', { name: /^Change Margaret Duncan’s access/ }).click();
      await page.getByRole('button', { name: 'Update', exact: true }).waitFor();
    },
    crop: DIALOG,
  },

  // Book extra hours
  {
    page: 'parents/book-extra-hours',
    name: 'page',
    as: 'parent:rahman',
    path: '/children/purchase-extra-hours',
    steps: (page) => chooseChild(page, 'Zara'),
  },
  {
    page: 'parents/book-extra-hours',
    name: 'choose',
    as: 'parent:rahman',
    path: '/children/purchase-extra-hours',
    steps: async (page) => {
      await chooseChild(page, 'Zara');
      await page.getByRole('region', { name: 'Book extra hours' }).getByRole('button', { name: 'Book extra hours' }).click();
      await page.getByRole('heading', { level: 1, name: 'Book extra hours' }).waitFor();
      await chooseFirstSessions(page);
      await page.getByRole('button', { name: 'Book 2 sessions' }).waitFor();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(600);
    },
  },
  {
    page: 'parents/book-extra-hours',
    name: 'confirm',
    as: 'parent:rahman',
    path: '/children/purchase-extra-hours',
    steps: async (page) => {
      await chooseChild(page, 'Zara');
      await page.getByRole('region', { name: 'Book extra hours' }).getByRole('button', { name: 'Book extra hours' }).click();
      await page.getByRole('heading', { level: 1, name: 'Book extra hours' }).waitFor();
      await chooseFirstSessions(page);
      await page.getByRole('button', { name: 'Book 2 sessions' }).click();
      await page.getByRole('dialog', { name: 'Confirm booking' }).waitFor();
    },
    crop: DIALOG,
  },
  {
    page: 'parents/book-extra-hours',
    name: 'phone',
    as: 'parent:rahman',
    path: '/children/purchase-extra-hours',
    viewport: 'phone',
    steps: async (page) => {
      await chooseChild(page, 'Zara');
      await page.getByRole('region', { name: 'Book extra hours' }).getByRole('button', { name: 'Book extra hours' }).click();
      await page.getByRole('heading', { level: 1, name: 'Book extra hours' }).waitFor();
      await chooseFirstSessions(page);
      await page.getByRole('button', { name: 'Book 2', exact: true }).waitFor();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(600);
    },
  },

  {
    // Ticking a session holds it, so the basket is emptied again afterwards
    page: 'parents/book-extra-hours',
    name: 'basket',
    as: 'parent:rahman',
    path: '/children/purchase-extra-hours',
    settings: ['bookingHold'],
    steps: async (page) => {
      await chooseChild(page, 'Zara');
      await page.getByRole('region', { name: 'Book extra hours' }).getByRole('button', { name: 'Book extra hours' }).click();
      await page.getByRole('heading', { level: 1, name: 'Book extra hours' }).waitFor();
      await page.getByRole('checkbox', { name: /\d\d:\d\d - \d\d:\d\d/ }).filter({ visible: true }).first().waitFor();
      // A run that stopped early leaves its sessions in the basket
      await emptyBasket(page);
      // One at a time: each is held before the next is ticked
      const sessions = page.getByRole('checkbox', { name: /\d\d:\d\d - \d\d:\d\d/ }).filter({ visible: true });
      // (a click, not check(): the box fills in only once the session is held)
      await sessions.nth(0).click();
      await page.getByText('left to book 1 session held for you').first().waitFor();
      await sessions.nth(1).click();
      await page.getByText('left to book 2 sessions held for you').first().waitFor();
      await page.getByRole('button', { name: 'Book 2 sessions', disabled: false }).first().waitFor();
      await page.mouse.move(0, 0);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(600);
    },
    after: emptyBasket,
  },

  // Pay for extra hours
  {
    page: 'parents/pay-for-extra-hours',
    name: 'to-pay',
    as: 'parent:rahman',
    path: '/children/purchase-extra-hours',
    steps: (page) => chooseChild(page, 'Zara'),
    crop: 'main',
  },
  {
    page: 'parents/pay-for-extra-hours',
    name: 'how-will-you-pay',
    as: 'parent:rahman',
    path: '/children/purchase-extra-hours',
    steps: async (page) => {
      await chooseChild(page, 'Zara');
      await page.getByRole('button', { name: 'Make a payment' }).first().click();
      await page.getByRole('radio', { name: 'Tax-Free Childcare' }).click();
      await page.getByRole('textbox', { name: 'Tax-Free Childcare reference' }).waitFor();
    },
    crop: DIALOG,
  },

  // Cancel extra hours
  {
    page: 'parents/cancel-extra-hours',
    name: 'booked',
    as: 'parent:rahman',
    path: '/children/purchase-extra-hours',
    steps: (page) => chooseChild(page, 'Zara'),
    crop: region('Booked sessions'),
  },
  {
    page: 'parents/cancel-extra-hours',
    name: 'confirm',
    as: 'parent:rahman',
    path: '/children/purchase-extra-hours',
    steps: async (page) => {
      await chooseChild(page, 'Zara');
      await page.getByRole('button', { name: /^Cancel the session on/ }).last().click();
      await page.getByRole('button', { name: 'Keep booking' }).waitFor();
    },
    crop: ALERT_DIALOG,
  },

  // Session calendar
  {
    page: 'parents/session-calendar',
    name: 'page',
    as: 'parent:rahman',
    path: '/session-calendar',
    steps: (page) => chooseChild(page, 'Zara'),
  },
  {
    page: 'parents/session-calendar',
    name: 'phone',
    as: 'parent:rahman',
    path: '/session-calendar',
    viewport: 'phone',
    steps: (page) => chooseChild(page, 'Zara'),
  },

  // Messages
  {
    page: 'parents/messages',
    name: 'list',
    as: 'parent:kelly',
    path: '/messaging',
  },
  {
    page: 'parents/messages',
    name: 'new',
    as: 'parent:kelly',
    path: '/messaging/new',
    steps: async (page) => {
      // Who can see the conversation is asked once it is about a child
      await page.getByRole('combobox', { name: /^Which child is it about/ }).click();
      await page.getByRole('option', { name: /Finn/ }).click();
      await page.getByText('Who can see this conversation?').waitFor();
      await page.mouse.move(0, 0);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(600);
    },
  },
];
