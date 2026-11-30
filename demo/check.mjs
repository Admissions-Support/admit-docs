#!/usr/bin/env node
// Checks the demo setup end to end: runs the web app locally against dev's API, signs in as the
// demo Admin through the real sign-in page, and saves a screenshot of the first screen.
//   npm run demo:check -- [screenshot.png]
import { DEMO_ADMIN } from './config.mjs';
import { launchBrowser, newContext, signInOnScreen, startWeb } from './lib/web.mjs';
const stop = await startWeb();
try {
  const browser = await launchBrowser();
  const page = await (await newContext(browser)).newPage();
  await signInOnScreen(page, { site: 'staff', vaultItem: DEMO_ADMIN.vaultItem });
  await page.waitForLoadState('networkidle');
  console.log('at', new URL(page.url()).pathname, '|', await page.getByRole('heading', { level: 1 }).first().innerText());
  if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
  await browser.close();
} finally {
  await stop();
}
