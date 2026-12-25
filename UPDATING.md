# Updating the Knowledge Base after Admit changes

This is the whole cycle, from "Admit changed" to an updated page with fresh screenshots. It is
written so an agent can follow it on its own; it will become a skill. Read `AGENTS.md` and
`STYLE.md` first: they say how a page is written. This file says how the work is run.

Status of each part: **Ready** works today. **Building** is in progress (see the plan in `plans/`).

**The rule:** a pull request that changes what people see in Admit, or a rule they follow, brings its docs change with it. Open the docs pull request into `develop` at the same time, and link the two. The cycle below catches what was missed.

## What you need

- Node 24 (`.nvmrc`), and `npm ci` in this repo.
- AWS access to the Admit account on the command line (`aws sts get-caller-identity` works). The
  scripts read dev's settings from Parameter Store with it; no secret lives in this repo.
- The 1Password service account for the vault "Admit E2E (dev)". On a Mac its token is read from
  the keychain (`op-service-account-admit-e2e`); anywhere else, set `OP_SERVICE_ACCOUNT_TOKEN`.
  Every demo sign-in, and the test mailbox's token, is in that vault.
- For screenshots: a checkout of `Admissions-Support/admit-web` at `develop` with its
  dependencies installed, beside this repo as `admit-web-capture` (or set `ADMIT_WEB_DIR`). The
  scripts build it and run it locally against dev's API, as the demo council; the browser maps
  the demo council's `*.admit.test` names to it, so nothing goes in `/etc/hosts`. Bring it up to
  date first: `git -C ../admit-web-capture fetch && git -C ../admit-web-capture checkout --detach origin/develop && (cd ../admit-web-capture && npm ci)`.
- Chromium for Playwright (`npx playwright install chromium`) and `ffmpeg` for clips.

## The demo council

Screenshots come from one organisation on dev, called **Admit** (subdomain `demo-dev`), with the
Admit logo and made-up data only. It exists so no council's name, logo or data appears in the
Knowledge Base, and so it can be wiped and rebuilt every time without touching anyone's test data.

| Step | Command | Status |
| --- | --- | --- |
| Set it up (once; safe to run again) | `npm run demo:bootstrap` | Ready |
| Wipe its data (dry run without `-- --yes`) | `npm run demo:reset -- --yes` | Ready |
| Fill it with made-up data (about 7 minutes) | `npm run demo:seed` | Ready |
| Check each application ended where the seed meant | `npm run demo:verify` | Ready |
| Run Admit locally as the demo council and sign in | `npm run demo:check` | Ready |
| Retake every screenshot and clip (a few seconds each) | `npm run capture` | Ready |

`demo/config.mjs` names the council, its accounts and dev's settings. Every script checks it is
talking to dev and to the demo council before it changes anything.

### What is real and what isn't

Almost everything goes through Admit's own API and sign-in, signed in as the demo accounts, so
the data is what Admit itself would make. Three steps write to dev's database directly, because
the API can't do them:

1. Giving the new organisation its Admin role's permissions. A new organisation's Admin role can
   only send invites, and the API only edits the signed-in user's own organisation.
2. The first Admin's invite, for the same reason. The invite is then accepted through the API's
   real sign-up, like any other.
3. Wiping the demo council's data before a new seed (the API can't delete most records).

Parents confirm their email with the code from the E2E test mailbox, as a parent would from their
inbox. Every account, parents included, gets authenticator two-factor (Admit refuses requests from
accounts without it); the secret goes on the account's vault item.

### What the demo council holds after a seed

Dates follow the day the seed runs: "this year" is the school year running now, "next year" the
one after. The town, Kirkbrae, and everyone in it are made up (`demo/data.mjs`).

- **Places:** Meadowbank Nursery and Riverside Early Learning Centre (council), Little Acorns
  Nursery (partner provider), Hilltop Childminding (childminder), in the areas Kirkbrae North and
  South; Kirkbrae Primary, St Bride's Primary (denominational) and Kirkbrae High School.
- **Settings:** 2 year olds, 3 and 4 year olds, deferred entry, Primary and Secondary cohorts;
  38 and 50 week models; ratios; Mornings, Afternoons, Two full days and Five full days; nursery
  years with August, January and April intakes; schools years with Primary 1 and S1 intakes;
  three application forms; three tags.
- **Staff** (sign-ins in the vault as "Admit demo – …"): Alex Morgan and Jordan Reid (Admin),
  Hannah Brodie (nursery staff, Meadowbank), Callum Watt (school staff, Kirkbrae Primary),
  Leah Thomson (read only), Priya Nair (partner provider, Little Acorns).
- **Families** (vault: "Admit demo – parent …"), and where each child's application ends up:

| Child | Parent | Application | Where it ends up |
| --- | --- | --- | --- |
| Zara Rahman | Aisha Rahman | Nursery, this year, Meadowbank mornings | Granted; 4 extra afternoons booked 84 days ahead, part paid, one cancelled; a conversation about them |
| Ruby Mackenzie | Tom Mackenzie | Nursery, this year, Riverside afternoons | Granted; 2 extra mornings booked 84 days ahead, paid in full |
| Noah Johnston | Emma Johnston | Nursery, this year, Little Acorns two full days | Granted; funding request waiting for the partner provider |
| Ella Duncan | Kirsty Duncan | Nursery, this year, Hilltop Childminding | Placed; grandmother Margaret Duncan is a trusted contact |
| Leo Kowalska | Olivia Kowalska | Nursery, next year, Meadowbank then Riverside | Matched |
| Amara Okafor | Chidi Okafor | Nursery, next year, Riverside then Little Acorns | Placed; a closed conversation about her start date |
| Finn Kelly | Siobhan Kelly | Nursery, next year, Meadowbank afternoons | Waiting list; a conversation in progress |
| Isla Grant | Hamish Grant | Nursery, next year, Meadowbank two full days | Placement rejected: refused by the council, reason no capacity; Admit then moved her choice to the waiting list (the council's "move to the waiting list" setting is on) |
| Mateo Pereira | Ana Pereira | Nursery, next year, Riverside afternoons | Withdrawn by the parent |
| Layla Al-Sayed | Mohammed Al-Sayed | Nursery, next year, Meadowbank mornings | Draft |
| Idris Rahman | Aisha Rahman | Primary 1, next year, Kirkbrae Primary | Matched (Primary 1 matching has run) |
| Erin Kelly | Siobhan Kelly | Primary 1, next year, St Bride's then Kirkbrae Primary | Matched |
| Lewis Grant | Hamish Grant | S1, next year, Kirkbrae High School | Submitted (S1 matching not run); an open conversation |
| Zara Rahman (again) | Yusuf Rahman | Nursery, this year, Riverside mornings | Submitted from her father's account: should be flagged as a suspected duplicate of Zara by the nightly check (3am), but wasn't on 13 December 2026 |

A parent can't cancel a booking in its last 28 days, so about eight weeks after a seed Zara's
bookings all read **Too late to cancel** and the cancel shot fails. Reseed, or cancel her unpaid
bookings as an Admin and book two later ones as Aisha Rahman. The second was done on 13 December
2026, without a reseed: she has 2 paid sessions in January 2027, 2 cancelled, and 2 unpaid in
March 2027.

Some features are off for the demo council, as they are for most councils: ordered waiting lists
and holding sessions while families book. A shot that needs one names it in `settings`, and the
capture script switches it on for that shot and back off again.

To show something the seed doesn't make, add it to the seed (`demo/seed/`) rather than by hand,
so the next update has it too.

`demo:bootstrap` also brings the Admin's login permission groups into line with its role, as
Admit does when a role changes.

## The cycle

### 1. Find what changed

- The release's pull requests and Admit's What's new content
  (`src/locales/en/whatsNew.json` in admit-web, with its releases in
  `src/components/whats-new/releases.json`) say what changed for people.
- Each page lists the Admit pages it describes in `appRoutes`. A change to one of those routes
  means the page needs checking. In admit-web, this lists the pages a release may have touched:
  `node scripts/docs-impact.mjs --base <branch or commit> --docs ../admit-docs`. It matches screens,
  not rules, so read the backend's pull requests as well.
- Make a plan in `plans/` with a row per page: New, Rewrite, Draft or Done, like
  `plans/2026-12-docs-update.md`.

### 2. Rebuild the demo data

```bash
npm run demo:bootstrap   # only if the demo council or its Admin is missing
npm run demo:reset
npm run demo:seed
```

### 3. Write the pages

Follow `AGENTS.md`: check every step in the app, take the labels from admit-web and the rules
from admit-backend, and set `lastVerified` when every step on the page has been done.

### 4. Take the screenshots

Declare each shot in its section's file in `capture/shots/` (`capture/README.md` lists the fields): the page it
belongs to, whose screen (`as`: a demo account), where to start, and the steps the page
describes, written with what a person sees (roles and labels). Then:

```bash
npm run capture                         # every shot
npm run capture -- staff/locations      # one page's shots
```

Each image is saved beside its page as `img/<page>-<name>.png` (clips as `.mp4`), from a
production build of Admit, so no development tools show. Welsh is hidden, because dev offers it to
every council and no live council has it yet. A shot whose steps no longer work fails
the run and is listed at the end: fix the page, not the script. Look at every changed image
before committing it.

### 5. Review and publish

- `npm run build` must pass. It fails on a broken link or a page missing its front matter.
- Push the branch. Vercel builds a preview of every push; make a share link for the reviewer
  (`vercel api /aliases/<deployment-host>/protection-bypass -X PATCH -F ttl=1209600`).
- David reviews the pages on the preview. Merge to `main` only when the Admit release they
  describe is live: `main` is public at kb.admit.app.
