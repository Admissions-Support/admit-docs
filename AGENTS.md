# Admit Knowledge Base: guide for agents

This repo is the Admit Knowledge Base, a [Starlight](https://starlight.astro.build) (Astro) site for council staff (only the staff site links to it). Parent pages are written to parents, for staff to share with families. Vercel builds a preview for every pull request. `main` is published at <https://kb.admit.app>: still from Netlify until the new version of Admit is released, then from Vercel. Merging to `main` makes a page public.

## Before you write

1. Read `STYLE.md`. Every page follows it.
2. Read the plan for the current piece of work in `plans/` (now: `plans/2026-12-docs-update.md`). It lists the pages, their status and the open questions.
3. Look at the app, not only the code. A page describes what someone sees and does.

## Run it

```bash
npm ci
npm start        # local preview at http://localhost:4321
npm run build    # must pass before you hand back
```

The build fails on a broken link, and on a page whose front matter is missing a field.

## Pages

- Pages are Markdown in `src/content/docs/<section>/`. The folder is the section: `parents/`, `staff/`, `partner-providers/`, `reference/`. The sidebar is built from the folders (`astro.config.mjs`).
- The page title goes in front matter, not in a `#` heading. Headings on the page start at `##`.
- Every page's front matter has, besides `title` (checked in `src/content.config.ts`):
  - `audience`: `parents`, `staff`, `partner-providers` or `everyone`.
  - `appRoutes`: the paths in Admit the page describes, such as `["/children/new-booking"]`. A release that changes one of them flags the page for checking.
  - `lastVerified`: the date every step on the page was last done in the app. Leave it out until then.
- Callouts are Starlight asides: `:::note`, `:::tip`, `:::caution`, `:::danger`, with an optional title in brackets.
- A subfolder becomes a sidebar group named after the folder, so name it as the group should read (`staff/Settings/`). Addresses are lowercased (`/staff/settings/…`). Order pages with `sidebar: { order: n }`.
- For numbered steps, write the page as `.mdx` and wrap the list in Starlight's `<Steps>`. Cards (`<CardGrid>`, `<LinkCard>`) and `<Badge>` come from `@astrojs/starlight/components` too.
- Screenshots are plain Markdown images (`![What it shows](./img/<page>-<what>.png)`); the site frames them. For a video, import it and use `src/components/Video.astro` (its comment shows how).
- The look (Geist, Admit's greens and Stone neutrals, light and dark) is in `src/styles/custom.css`; the header title and footer are `src/components/SiteTitle.astro` and `Footer.astro`. Old Docusaurus addresses redirect in `astro.config.mjs`.

## Where the facts come from

In this order:

1. **The app on dev**, signed in as the role the page is for. This is what the page must match.
2. **admit-web** (`Admissions-Support/admit-web`): on-screen labels, messages and which role sees what. Search `src/` for the exact label.
3. **admit-backend** (`Admissions-Support/admit-backend`): the rules, such as deadlines, eligibility, scoring and matching, booking and cancelling, and permissions.
4. **Glossaries and decisions:** `CONTEXT.md` and `docs/adr/` in both repos.
5. **admit-web `docs/OVERHAUL_CHANGELOG.md`:** what changed in the new version, area by area. Use it to find what to cover, then check each item in the app. Its entries can be wrong about production: confirm against the code.

## Real, not simulated

- Write a step only after you have done it in the app, or the capture script has.
- Write a rule only after you have seen it in the app or read it in the code. Note the file in the pull request description.
- If you can't confirm something, don't publish it. Add it to the **Unconfirmed** list in the plan with what you would need to confirm it.
- Many things are set by each council (school years, deadlines, scoring, extra hours prices, cancellation windows). Never write one council's setting as if it were Admit's rule. Write "Your council decides…" and, on staff pages, link to the setting.

## Screenshots and videos

- Capture from the **Admit demo council** on dev (`demo-dev`), with its made-up data only. `UPDATING.md` says how to rebuild it and lists who and what is in it. Never capture real or anonymised council data (staging's West Lothian data included) for a public page.
- Before capturing, check dev runs the new version of Admit (sentence-case labels and the **Overview** page for staff). If it still shows the old version, stop and ask Josh.
- Capture with a script, not by hand, so shots can be taken again after the next change: declare the shot in its section's file in `capture/shots/` and run `npm run capture` (`UPDATING.md`, step 4).
- Name images `<page>-<what-it-shows>.png` and save them in an `img/` folder beside the page.
- Sign in with the test accounts David gives you. Never commit passwords, codes or saved sign-in state. Keep them outside the repo.
- Videos: under 15 seconds, silent, MP4 (H.264), under 2 MB, embedded with `<video controls muted loop playsInline>`.

## Branches and pull requests

- Work happens on `develop`, as in admit-web and admit-backend. Branch from it and open pull requests into it (`gh pr create --base develop`: the repo's default branch is `main`). It holds the December 2026 update, which was on `docs/overhaul-docs-update` until 17 December 2026.
- Don't merge into `main` until the new version of Admit is released. `main` is public.
- In each pull request, list the pages changed, the Vercel preview link, and anything still unconfirmed.

## Before you hand back

- `npm run build` passes.
- Every image has alt text and shows demo data only.
- The page passes the checks at the end of `STYLE.md`.
- The plan's page table and Unconfirmed list are up to date.
