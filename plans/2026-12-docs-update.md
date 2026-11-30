# Knowledge Base update for the new version of Admit

**Owner:** Josh's agent drafts every page and shot; David Stoddart reviews them. **Finish by:** Friday 4 December 2026. **Goes live:** when the new version of Admit is released (the UI overhaul). Until then, everything stays on the `docs/overhaul-docs-update` branch, and the pull request's Vercel preview is where it gets reviewed.

## What done looks like

- Every page in admit-web's staff, parent and partner provider sites is covered by at least one page here (the table below).
- The rules behind each task are written down, not only the buttons: deadlines, eligibility, matching, booking, cancelling, payment and permissions.
- Every page follows `STYLE.md`, and the parent pages read easily for someone reading in their second language on a phone.
- Screenshots come from a script, with demo data only, and match the new version of Admit.
- `npm run build` passes, and the Unconfirmed list below is empty or agreed with Josh.

## Order of work

1. **Demo data.** On dev, in an organisation called Admit with the Admit logo, so no council's name or logo appears. Use West Lothian's set-up on WLC dev as the pattern (school years, session types, week models, ratios, cohorts, application forms), and make up every name, child, address and location. Create believable made-up data: about 3 nurseries, 2 primary and 1 secondary school, a partner provider, a current and a next school year, and about 20 children with applications in every status (draft, submitted, matched, placed, granted, waiting list, rejected, withdrawn). Include extra hours bookings (paid, part paid, due, cancelled), messages (open and closed), trusted contacts and a suspected duplicate. Create it with a script, through Admit's API signed in as staff and as parents, so it can be made again after a reset. No real names, addresses or schools.
2. **Capture script.** In this repo, under `capture/`: Playwright as a dev dependency, shots declared in `capture/shots.ts` (id, site, role, path, steps to reach the state, element to crop to, viewport, output file), the clock fixed to one date so dates don't drift, light theme, and sign-in state read from a folder outside the repo. One command takes every shot again: `npm run capture`. Short videos use Playwright's video recording, converted to MP4 with ffmpeg.
3. **Write the pages,** a section at a time, in the order of the table: parents and carers first, then staff, then partner providers, then reference. Take the shots as you go.
4. **Rewrite the existing pages** into the new structure and style (see "Existing pages" below), with new screenshots.
5. **Check What's new.** What changed lives in the app itself, not here: a "What's new in Admit" card in the staff sidebar and on the parent's Home opens it (admit-web #2189, content in `src/components/whats-new/whats-new-content.tsx`). Read it against the app, and link to the matching Knowledge Base pages from your staff guide where it helps.

## Sources

See `AGENTS.md` for the order of trust. In short: the app on dev first, then admit-web for labels and who sees what, then admit-backend for the rules, then `docs/OVERHAUL_CHANGELOG.md` in admit-web for what changed. Many rules are council settings. Write "Your council decides…" and link the staff page for the setting.

## Structure and pages

Status: **New** (write it), **Rewrite** (an existing page to bring up to date), **Draft** (written, needs shots and checks), **Done**.

### Getting started

| Page | Covers | Status |
| --- | --- | --- |
| Introduction | What Admit is, who each section is for, how to get help | Rewrite (`intro.md`) |

### Parents and carers

Written to parents ("you"), in the plainest English on the site, for staff to share with families.

| Page | Covers (parent site path) | Status |
| --- | --- | --- |
| Create an account and sign in | Sign-up, invitations, confirming your email, forgotten password (`/auth/*`) | Rewrite (`authentication/parents.md`) |
| Two-factor authentication | Setting it up, changing the way you get a code | New |
| Your account | Your details, password, two-factor (`/parent/overview`) | New |
| Home | Things to do, where your applications stand, coming up, your children (`/`) | New |
| Add a child | Adding a child, "We may already have your child's details", claims (`/children/add`, `/parent/claims`) | New |
| Your child's details | Details, documents, applications (`/children/overview`) | New |
| Apply for a place | When you can apply (the application window and deadline), eligibility, the 5 steps, choices, copying answers, submitting (`/applications/*`) | New |
| After you apply | Statuses in plain words, what happens next, a granted place, asking for a change, withdrawing and its deadline | New |
| Trusted contacts | Adding, changing and removing, what they can do | Rewrite (part of `benh/bookings.md`) |
| Book extra hours | Availability, filters, booking, totals and combination prices (`/children/new-booking`) | Rewrite (`benh/bookings.md`) |
| Pay for extra hours | Ways to pay, credit, part payments | New |
| Cancel extra hours | Cancellation deadline, what happens to the money | New |
| Session calendar | What the dots mean, closures (`/session-calendar`) | New |
| Messages | Starting a conversation, replying, attachments, closed conversations (`/messaging`) | New |

### Council staff

| Page | Covers (staff site path) | Status |
| --- | --- | --- |
| Sign in and two-factor authentication | Staff sign-in, invitations | Rewrite (`authentication/la-stafff.md`) |
| Overview | Counts, Needs attention, Coming up (`/overview`) | New |
| Find anything with Search | Ctrl + K, what it finds and starts | New |
| Tables | Columns, Layout, filters, export | New |
| Applications lists | ELC, primary and secondary lists, columns, layout (`/applications*`) | New |
| The application quick view | Needs attention, choices, status changes, notes, start date, assigned to, tags, activity | New |
| Statuses | Every application and choice status and what moves it | New |
| Matching and placing | Run matching, the result, checks before placing, placing and granting, emails sent | New |
| Refusing a choice | Reasons for refusal and the wording parents see | New |
| Acting on several applications | Apply an action, bulk progress, rescore, request funding | New |
| Bulk upload | Nursery, primary and secondary uploads, the sample file, fixing rows | New |
| Start an application for a family | Staff-started applications, prescribed choices | New |
| Children | The Children list, a child's page, logs, duplicates and merging, payments (`/children`) | Rewrite (part of `authentication/parents.md`: assigning a parent) |
| Acting for a parent | Impersonation and what you can and can't do | New |
| Locations | Nurseries and schools, sessions, capacity, resources, closures, funded hours (`/locations/*`) | New |
| Extra hours | Products, prices and price schedules, availability, bookings for a child (`/extra-hours-bookings`) | Rewrite (`benh/benh.md`) |
| Messaging | Lists, filters, assigning, closing and reopening, cohorts (`/messaging`) | New |
| Reports | One section per report: what it shows, its options, how to read it (`/reporting/*`) | Rewrite (`benh/reports.md` covers extra hours reports only) |
| Query Builder | Building, running, saving and exporting a query | New |
| Platform users and user groups | Inviting staff, permissions (`/platform-users/*`) | Rewrite (part of `authentication/la-stafff.md`) |
| Settings | One page per settings area: organisation details and branding, catchment areas, week models, school years, session types, ratios, location grouping, cohorts, application forms, application tags, emails (`/settings/*`) | Rewrite (`Settings-pages/*`) |

### Partner providers

| Page | Covers | Status |
| --- | --- | --- |
| Partner provider guide | Signing in, the funding list, confirming details and hours, your nursery's details, closure days (`/partner-provider/*`) | New |

### Reference

| Page | Covers | Status |
| --- | --- | --- |
| Glossary | ELC, cohort, intake, week model, session type, split placement, catchment, placing request, and the rest | New |
| Rules at a glance | The rules from the pages above in one place, marking which are council settings | New |
| Browsers and devices | Supported browsers, phones, what older browsers get | New |
| FAQ | Rewrite for both audiences, plain words | Rewrite (`faq.md`) |

## Existing pages

Every existing page moves into the structure above and is rewritten in the new style, with new screenshots. Old screenshots show the old version of Admit: replace them all. Take out "BENH" in favour of "extra hours", and Title Case headings in favour of sentence case.

## Decided

- **Starlight, hosted on Vercel** (Josh, 30 November 2026). The site moved from Docusaurus to Starlight on this branch. Vercel builds the previews now; `kb.admit.app` moves from Netlify to Vercel when the new version is released.
- **Josh's agent drafts, David reviews** (Josh, 30 November 2026).
- **Screenshots come from an Admit organisation on dev**, with made-up data modelled on West Lothian's set-up (Josh, 30 November 2026).

- **The Knowledge Base is for staff.** Only the staff site links to it (`kb.admit.app`), and that stays (Josh, 27 November 2026). The parent pages are written for parents all the same, so councils can send or copy them to families, and so staff can see what parents see.

## Open questions (for Josh)

- **Release date** of the new version.
- **Council-specific pages.** Some reports (Applications by School, Nursery Capacity by Pattern, Nursery Applications by Location) were built for West Lothian. Document them for everyone, or mark them?
- **Partner providers.** Is a single page enough, or do they need a section?

## Unconfirmed

Anything written from the code or the changelog but not yet seen in the app. Clear each item before release.

- (none yet)
