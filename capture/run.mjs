#!/usr/bin/env node
// Takes every screenshot and clip declared in capture/shots/ from Admit running locally as
// the demo council (see demo/lib/web.mjs), signed in as the demo accounts. Each shot does the
// steps its page describes, so a shot whose steps no longer work fails, and the page needs
// checking. Run after `npm run demo:reset -- --yes && npm run demo:seed`.
//
//   npm run capture                      every shot
//   npm run capture -- <id or page> ...  only shots whose id or page starts with one of these
//   ADMIT_WEB_MODE=dev npm run capture   the dev server instead of a production build (faster;
//                                        its development toolbar shows, so not for publishing)
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEMO_ADMIN } from '../demo/config.mjs';
import { FAMILIES, STAFF } from '../demo/data.mjs';
import { withCouncilSettings } from './council-settings.mjs';
import { launchBrowser, newContext, PARENT_URL, signInOnScreen, STAFF_URL, startWeb } from '../demo/lib/web.mjs';
import { readdirSync } from 'node:fs';

const root = fileURLToPath(new URL('..', import.meta.url));
const VIEWPORTS = { desktop: { width: 1440, height: 900 }, tall: { width: 1440, height: 1040 }, phone: { width: 390, height: 844 } };

/** `as`: 'admin', a STAFF key, 'parent:<family>' or 'trustee:<family>' */
function account(as) {
  if (as === 'admin') return { site: 'staff', vaultItem: DEMO_ADMIN.vaultItem };
  const [kind, key] = as.split(':');
  if (kind === 'parent') return { site: 'parent', vaultItem: FAMILIES.find((f) => f.key === key).vaultItem };
  if (kind === 'trustee') return { site: 'parent', vaultItem: `Admit demo – trustee ${key}` };
  const staff = STAFF.find((s) => s.key === as);
  if (!staff) throw new Error(`No demo account "${as}"`);
  return { site: 'staff', vaultItem: staff.vaultItem };
}

/**
 * The "What's new" card shows until each person dismisses it, and appears once their preferences
 * have loaded, after the page itself. Dismiss it as they would, unless the shot is about it.
 */
async function dismissWhatsNew(page) {
  // The page holds a hidden copy for the other layout (phone or desktop): use the one on screen
  const card = page.getByText("What's new in Admit").filter({ visible: true }).first();
  if (await card.waitFor({ timeout: 5_000 }).then(() => true, () => false)) {
    await page.getByRole('button', { name: 'Dismiss' }).filter({ visible: true }).first().click();
    await card.waitFor({ state: 'hidden', timeout: 10_000 });
  }
}

/**
 * Dev offers every council all of Admit's languages, so people can test them. No live council offers
 * a second language yet, and their screens show no language switch, so the shots don't either.
 */
async function englishOnly(context) {
  await context.route(/\/organisations\/metadata\?/, async (route) => {
    const response = await route.fetch();
    if (!response.ok()) return route.fulfill({ response });
    await route.fulfill({ response, json: { ...(await response.json()), languages: ['en'] } });
  });
}

/** Signs each account in once per run (a second sign-in within 30 seconds would reuse its code) */
const sessions = new Map();
async function sessionFor(browser, as) {
  if (!sessions.has(as)) {
    const { site, vaultItem } = account(as);
    const context = await newContext(browser);
    await englishOnly(context);
    const page = await context.newPage();
    await signInOnScreen(page, { site, vaultItem });
    sessions.set(as, await context.storageState());
    await context.close();
  }
  return sessions.get(as);
}

function outputPath(shot, ext) {
  return join(root, 'src/content/docs', dirname(shot.page), 'img', `${shot.page.split('/').at(-1)}-${shot.name}.${ext}`);
}

/** A list can still be on its grey placeholders after the network goes quiet */
async function loaded(page) {
  await page.waitForFunction(() => ![...document.querySelectorAll('[data-slot="skeleton"], [role="status"][aria-busy="true"]')].some((el) => el.checkVisibility()));
  // The placeholders fade out as the content comes in
  await page.waitForTimeout(500);
  // A dropped request leaves Admit's own error screen, which looks like a page
  if (await page.getByRole('heading', { name: "Couldn't connect" }).filter({ visible: true }).count()) {
    throw new Error("Admit couldn't connect: take this shot again");
  }
}

async function take(browser, shot) {
  const { site } = account(shot.as);
  const viewport = VIEWPORTS[shot.viewport ?? 'desktop'];
  const videoDir = shot.video ? join(root, 'capture/.video', shot.id) : null;
  const context = await newContext(browser, {
    viewport,
    storageState: await sessionFor(browser, shot.as),
    colorScheme: shot.theme ?? 'light',
    ...(videoDir ? { recordVideo: { dir: videoDir, size: viewport } } : {}),
  });
  await englishOnly(context);
  const page = await context.newPage();
  try {
    await page.goto((site === 'staff' ? STAFF_URL : PARENT_URL) + shot.path);
    await page.waitForLoadState('networkidle');
    if (!shot.keepWhatsNew) await dismissWhatsNew(page);
    if (shot.steps) await shot.steps(page);
    await page.waitForLoadState('networkidle');
    await loaded(page);
    await page.evaluate(() => document.fonts.ready);
    if (!shot.video) {
      // The first picture of a long page can be drawn in the fallback font, though Admit's own has
      // loaded. The next one is right, so throw one away.
      await page.screenshot();
      const file = outputPath(shot, 'png');
      mkdirSync(dirname(file), { recursive: true });
      const target = shot.crop ? page.locator(shot.crop).first() : page;
      await target.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
      return file;
    }
  } finally {
    // Also when the steps failed part way: what they saved still has to be put back
    if (shot.after) await shot.after(page);
    await context.close();
  }
  // Clips: silent H.264 MP4, small enough to load fast (AGENTS.md: under 15 seconds, under 2 MB)
  const webm = await page.video().path();
  const file = outputPath(shot, 'mp4');
  mkdirSync(dirname(file), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart', file]);
  rmSync(videoDir, { recursive: true, force: true });
  return file;
}

const filters = process.argv.slice(2);
// Each file in capture/shots/ holds one section's shots (see capture/README.md)
const shotsDir = new URL('./shots/', import.meta.url);
const SHOTS = [];
for (const file of readdirSync(shotsDir).filter((f) => f.endsWith('.mjs')).sort()) {
  SHOTS.push(...(await import(new URL(file, shotsDir))).SHOTS);
}
const ids = new Set();
for (const s of SHOTS) {
  s.id = `${s.page}#${s.name}`;
  if (ids.has(s.id)) throw new Error(`Two shots are called ${s.id}`);
  ids.add(s.id);
}
const shots = SHOTS.filter((s) => !filters.length || filters.some((f) => s.id.startsWith(f)));
if (!shots.length) throw new Error(`No shots match ${filters.join(', ')}`);

const stop = await startWeb();
const failures = [];
try {
  const browser = await launchBrowser();
  for (const shot of shots) {
    try {
      const file = await withCouncilSettings(shot.settings ?? [], () => take(browser, shot));
      console.log(`capture: ${shot.id} → ${file.slice(root.length)}`);
    } catch (err) {
      failures.push(shot.id);
      console.error(`capture: ${shot.id} FAILED: ${err.message.split('\n')[0]}`);
    }
  }
  await browser.close();
} finally {
  await stop();
}
if (failures.length) {
  console.error(`\ncapture: ${failures.length} of ${shots.length} failed. Their pages need checking:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`capture: ${shots.length} taken`);
