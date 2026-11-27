# Admit Knowledge Base: guide for agents

This repo is the Admit Knowledge Base, a Docusaurus 3 site for council staff (only the staff site links to it). Parent pages are written to parents, for staff to share with families. Netlify builds a preview for every pull request and publishes `main` to <https://admit-documentation.netlify.app>. Merging to `main` makes a page public.

## Before you write

1. Read `STYLE.md`. Every page follows it.
2. Read the plan for the current piece of work in `plans/` (now: `plans/2026-12-docs-update.md`). It lists the pages, their status and the open questions.
3. Look at the app, not only the code. A page describes what someone sees and does.

## Run it

```bash
npm ci
npm start        # local preview at http://localhost:3000
npm run build    # must pass before you hand back: a broken link fails the build
```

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

- Capture from the **GearedApp dev organisation** on dev, with demo data only. Never capture real or anonymised council data (staging's West Lothian data included) for a public page.
- Before capturing, check dev runs the new version of Admit (sentence-case labels and the **Overview** page for staff). If it still shows the old version, stop and ask Josh.
- Capture with a script, not by hand, so shots can be taken again after the next change. The plan says where the script lives and how shots are declared.
- Name images `<page>-<what-it-shows>.png` and save them in an `img/` folder beside the page.
- Sign in with the test accounts David gives you. Never commit passwords, codes or saved sign-in state. Keep them outside the repo.
- Videos: under 15 seconds, silent, MP4 (H.264), under 2 MB, embedded with `<video controls muted loop playsInline>`.

## Branches and pull requests

- The December 2026 update lives on `docs/overhaul-docs-update`. Branch from it and open pull requests into it, or commit to it directly if you are the only one working on it.
- Don't merge into `main` until the new version of Admit is released. `main` is public.
- In each pull request, list the pages changed, the Netlify preview link, and anything still unconfirmed.

## Before you hand back

- `npm run build` passes.
- Every image has alt text and shows demo data only.
- The page passes the checks at the end of `STYLE.md`.
- The plan's page table and Unconfirmed list are up to date.
