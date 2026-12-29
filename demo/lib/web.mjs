// Runs Admit's web app locally against dev's API (or ADMIT_API_URL's), as the demo council, for the steps that need
// the real screens (screenshots, and anything the API can't do). The demo council has no web
// address on dev, so the app is served on *.admit.test and the browser maps those names to this
// machine; nothing needs adding to /etc/hosts.
import { spawn, execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { API_URL, DEMO, DEV, SENTRY_DSN } from '../config.mjs';
import { checkApiReadsDev } from './api.mjs';
import { ssm } from './secrets.mjs';

const PORT = Number(process.env.ADMIT_WEB_PORT ?? 8091);

export const STAFF_URL = `https://dashboard-${DEMO.subdomain}.admit.test:${PORT}`;
export const PARENT_URL = `https://${DEMO.subdomain}.admit.test:${PORT}`;

/** The admit-web checkout to run: ADMIT_WEB_DIR, else a sibling `admit-web-capture` */
function webDir() {
  const dir = resolve(process.env.ADMIT_WEB_DIR ?? new URL('../../../admit-web-capture', import.meta.url).pathname);
  if (!existsSync(`${dir}/package.json`) || !existsSync(`${dir}/node_modules`)) {
    throw new Error(`No admit-web checkout with node_modules at ${dir}: set ADMIT_WEB_DIR (see UPDATING.md)`);
  }
  const branch = execFileSync('git', ['-C', dir, 'rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
  const behind = execFileSync('git', ['-C', dir, 'rev-list', '--count', 'HEAD..origin/develop'], { encoding: 'utf8' }).trim();
  if (behind !== '0') console.warn(`web: ${dir} (${branch}) is ${behind} commits behind origin/develop`);
  return dir;
}

/** The app's settings for dev, as a local run: every value but Sentry's is dev's, none is secret */
async function webEnv() {
  const parentClientId = await ssm(DEV.ssm.parentClientId);
  return {
    VITE_ENVIRONMENT: 'local',
    VITE_API_URL: `${API_URL}/`,
    VITE_AWS_REGION: DEV.region,
    VITE_USER_POOL_ID: DEV.userPoolId,
    VITE_IDENTITY_POOL_ID: 'eu-west-2:5abadd04-613f-4a38-8343-341a1e1c49f8',
    VITE_USER_POOL_DOMAIN: 'admit-dev.auth.eu-west-2.amazoncognito.com/',
    VITE_USER_POOL_WEB_CLIENT_ID: await ssm(DEV.ssm.staffClientId),
    VITE_USER_POOL_WEB_CLIENT_ID_PARENT: JSON.stringify({ [DEMO.subdomain]: parentClientId }),
    VITE_BUCKET: DEV.publicBucket,
    VITE_PUBLIC_PATH: 'public',
    VITE_APPLICATION_UPLOAD_BUCKET: 'application-uploads-dev',
    VITE_MESSAGING_BUCKET: 'messaging-files-dev',
    VITE_TURNSTILE_SITE_KEY: await ssm('dev_TURNSTILE_SITE_KEY'),
    VITE_DASHBOARD: 'admin',
    VITE_REDIRECT_SIGN_IN_URL: `${PARENT_URL}/auth/sign-in`,
    VITE_APPLICATIONS_PATH: 'applications',
    VITE_SENTRY_DSN: SENTRY_DSN,
  };
}

function waitFor(child, pattern, label, getOutput, ms) {
  return new Promise((resolveWait, reject) => {
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`${label} took over ${ms / 1000}s:\n${getOutput().slice(-2000)}`));
    }, ms);
    const check = () => {
      if (pattern.test(getOutput())) {
        clearTimeout(timer);
        resolveWait();
      }
    };
    child.stdout.on('data', check);
    child.stderr.on('data', check);
    child.once('exit', (code) => {
      clearTimeout(timer);
      if (pattern.test(getOutput())) resolveWait();
      else reject(new Error(`${label} stopped (exit ${code}):\n${getOutput().slice(-2000)}`));
    });
  });
}

function run(dir, args, env) {
  const child = spawn('npx', args, { cwd: dir, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  child.stdout.on('data', (d) => (output += d));
  child.stderr.on('data', (d) => (output += d));
  return { child, output: () => output };
}

/**
 * Starts the app and waits until it answers. Returns a function that stops it.
 * `production` (the default) builds the app as it ships and serves that build, so screenshots
 * show no development-only tools; `dev` runs the dev server, which starts faster.
 */
export async function startWeb({ mode = process.env.ADMIT_WEB_MODE ?? 'production' } = {}) {
  const dir = webDir();
  await checkApiReadsDev();
  const env = { ...process.env, ...(await webEnv()), __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS: '.admit.test' };
  const serve = ['--host', '127.0.0.1', '--port', String(PORT), '--strictPort'];
  let server;
  if (mode === 'dev') {
    server = run(dir, ['vite', ...serve], env);
  } else {
    // One build folder per port, so two capture runs at once don't overwrite each other's build
    const outDir = `${dir}/dist-docs-capture-${PORT}`;
    // Taking the shots a section at a time needs one build, not one for each section
    if (!(process.env.ADMIT_WEB_BUILD === 'reuse' && existsSync(`${outDir}/index.html`))) {
      const build = run(dir, ['vite', 'build', '--outDir', outDir, '--emptyOutDir'], { ...env, NODE_ENV: 'production' });
      await waitFor(build.child, /built in/i, 'Building the web app', build.output, 600_000);
    }
    server = run(dir, ['vite', 'preview', '--outDir', outDir, ...serve], env);
  }
  await waitFor(server.child, /Local:|ready in/i, 'Starting the web app', server.output, 120_000);
  return () =>
    new Promise((done) => {
      if (server.child.exitCode !== null) return done();
      server.child.once('exit', done);
      server.child.kill('SIGTERM');
    });
}

/** A browser that reaches the local app at the demo council's names */
export function launchBrowser() {
  const args = ['--host-resolver-rules=MAP *.admit.test 127.0.0.1'];
  // On a Mac its graphics process can hang as it starts, and then no page is drawn
  if (process.platform === 'darwin') args.push('--in-process-gpu');
  return chromium.launch({ args });
}

export async function newContext(browser, options = {}) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, ...options });
  for (const url of [STAFF_URL, PARENT_URL]) {
    await context.addCookies([{ name: 'cookiePreference', value: 'decline', url }]);
  }
  return context;
}

/**
 * Signs in through the app's own sign-in page with a vault item's password and authenticator
 * code, and waits for the first signed-in screen. `site` is 'staff' or 'parent'.
 */
export async function signInOnScreen(page, { site, vaultItem }) {
  const { vaultCode, vaultField } = await import('./secrets.mjs');
  const base = site === 'staff' ? STAFF_URL : PARENT_URL;
  await page.goto(`${base}/auth/sign-in`);
  await page.locator('input[name="email"]').fill(vaultField(vaultItem, 'username'));
  await page.locator('input[name="password"]').fill(vaultField(vaultItem, 'password'));
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => u.pathname.startsWith('/auth/verify') || !u.pathname.startsWith('/auth/'), { timeout: 45_000 });
  // Cognito takes each authenticator code once: another run signing in as the same account
  // within its 30 seconds gets it refused, so wait for the next code and try again
  for (let attempt = 1; new URL(page.url()).pathname.startsWith('/auth/verify'); attempt++) {
    const code = page.locator('#code, input[autocomplete="one-time-code"]').first();
    await code.fill(vaultCode(vaultItem));
    const signedIn = await page
      .waitForURL((u) => !u.pathname.startsWith('/auth/'), { timeout: 15_000 })
      .then(() => true, () => false);
    if (signedIn) break;
    if (attempt >= 3) throw new Error(`${vaultItem}: the authenticator code was refused three times`);
    await page.waitForTimeout((31 - (Math.floor(Date.now() / 1000) % 30)) * 1000);
    await code.fill('');
  }
  await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 45_000 });
}
