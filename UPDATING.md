# Updating the Knowledge Base after Admit changes

This is the whole cycle, from "Admit changed" to an updated page with fresh screenshots. It is
written so an agent can follow it on its own; it will become a skill. Read `AGENTS.md` and
`STYLE.md` first: they say how a page is written. This file says how the work is run.

Status of each part: **Ready** works today. **Building** is in progress (see the plan in `plans/`).

## What you need

- Node 24 (`.nvmrc`), and `npm ci` in this repo.
- AWS access to the Admit account on the command line (`aws sts get-caller-identity` works). The
  scripts read dev's settings from Parameter Store with it; no secret lives in this repo.
- The 1Password service account for the vault "Admit E2E (dev)". On a Mac its token is read from
  the keychain (`op-service-account-admit-e2e`); anywhere else, set `OP_SERVICE_ACCOUNT_TOKEN`.
  Every demo sign-in, and the test mailbox's token, is in that vault.
- For screenshots: a checkout of `Admissions-Support/admit-web` on `develop` with its
  dependencies installed. The capture script runs it locally against dev's API.

## The demo council

Screenshots come from one organisation on dev, called **Admit** (subdomain `demo-dev`), with the
Admit logo and made-up data only. It exists so no council's name, logo or data appears in the
Knowledge Base, and so it can be wiped and rebuilt every time without touching anyone's test data.

| Step | Command | Status |
| --- | --- | --- |
| Set it up (once; safe to run again) | `npm run demo:bootstrap` | Ready |
| Wipe its data | `npm run demo:reset` | Building |
| Fill it with made-up data | `npm run demo:seed` | Building |
| Retake every screenshot and clip | `npm run capture` | Building |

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

`demo:bootstrap` also brings the Admin's login permission groups into line with its role, as
Admit does when a role changes.

## The cycle

### 1. Find what changed

- The release's pull requests and Admit's What's new content
  (`src/components/whats-new/whats-new-content.tsx` in admit-web) say what changed for people.
- Each page lists the Admit pages it describes in `appRoutes`. A change to one of those routes
  means the page needs checking. (A script that lists the pages a release touched: Building.)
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

Declare each shot in `capture/shots.ts` beside the page that uses it, then run `npm run capture`.
A shot whose steps no longer work fails the run: fix the page, not the script.

### 5. Review and publish

- `npm run build` must pass. It fails on a broken link or a page missing its front matter.
- Push the branch. Vercel builds a preview of every push; make a share link for the reviewer
  (`vercel api /aliases/<deployment-host>/protection-bypass -X PATCH -F ttl=1209600`).
- David reviews the pages on the preview. Merge to `main` only when the Admit release they
  describe is live: `main` is public at kb.admit.app.
