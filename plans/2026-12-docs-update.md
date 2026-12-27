# Knowledge Base update for the new version of Admit

**Owner:** Josh's agent drafts every page and shot; David Stoddart reviews them. **Finish by:** Friday 4 December 2026. **Goes live:** when the new version of Admit is released (the UI overhaul). Until then, everything stays on the `develop` branch (`docs/overhaul-docs-update` until 17 December 2026), and the pull request's Vercel preview is where it gets reviewed.

## What done looks like

- Every page in admit-web's staff, parent and partner provider sites is covered by at least one page here (the table below).
- The rules behind each task are written down, not only the buttons: deadlines, eligibility, matching, booking, cancelling, payment and permissions.
- Every page follows `STYLE.md`, and the parent pages read easily for someone reading in their second language on a phone.
- Screenshots come from a script, with demo data only, and match the new version of Admit.
- `npm run build` passes, and the Unconfirmed list below is empty or agreed with Josh.

## Order of work

1. **Demo data.** Done: the Admit demo council on dev (`demo-dev`), built by `npm run demo:reset -- --yes && npm run demo:seed`. `UPDATING.md` lists what it holds.
2. **Capture script.** Done: `capture/shots.mjs` and `npm run capture` (see `UPDATING.md`). Shots are taken from a production build of Admit running locally against dev's API as the demo council.
3. **Write the pages,** a section at a time, in the order of the table: parents and carers first, then staff, then partner providers, then reference. Take the shots as you go.
4. **Rewrite the existing pages** into the new structure and style (see "Existing pages" below), with new screenshots.
5. **Check What's new.** What changed lives in the app itself, not here: a "What's new in Admit" card in the staff sidebar and on the parent's Home opens it (admit-web #2189, content in `src/components/whats-new/whats-new-content.tsx`). Read it against the app, and link to the matching Knowledge Base pages from your staff guide where it helps.

## Sources

See `AGENTS.md` for the order of trust. In short: the app on dev first, then admit-web for labels and who sees what, then admit-backend for the rules, then `docs/OVERHAUL_CHANGELOG.md` in admit-web for what changed. Many rules are council settings. Write "Your council decides…" and link the staff page for the setting.

## Structure and pages

Status: **New** (write it), **Rewrite** (an existing page to bring up to date), **Draft** (written, needs shots and checks), **Done** (written, checked and shot; waiting for David's review).

### Getting started

| Page | Covers | Status |
| --- | --- | --- |
| Introduction | What Admit is, who each section is for, how to get help | Done |

### Parents and carers

Written to parents ("you"), in the plainest English on the site, for staff to share with families.

| Page | Covers (parent site path) | Status |
| --- | --- | --- |
| Create an account and sign in | Sign-up, invitations, confirming your email, forgotten password (`/auth/*`) | Done |
| Two-factor authentication | Setting it up, changing the way you get a code | Done |
| Your account | Your details, password, two-factor (`/parent/overview`) | Done |
| Home | Things to do, where your applications stand, coming up, your children (`/`) | Done |
| Add a child | Adding a child, "We may already have your child's details", claims (`/children/add`, `/parent/claims`) | Done |
| Your child's details | Details, documents, applications (`/children/overview`) | Done |
| Apply for a place | When you can apply (the application window and deadline), eligibility, the 5 steps, choices, copying answers, submitting (`/applications/*`) | Done |
| After you apply | Statuses in plain words, what happens next, a granted place, asking for a change, withdrawing and its deadline | Done |
| Trusted contacts | Adding, changing and removing, what they can do | Done |
| Book extra hours | Availability, filters, booking, totals and combination prices (`/children/new-booking`) | Done |
| Pay for extra hours | Ways to pay, credit, part payments | Done |
| Cancel extra hours | Cancellation deadline, what happens to the money | Done |
| Session calendar | What the dots mean, closures (`/session-calendar`) | Done |
| Messages | Starting a conversation, replying, attachments, closed conversations (`/messaging`) | Done |

### Council staff

| Page | Covers (staff site path) | Status |
| --- | --- | --- |
| Sign in and two-factor authentication | Staff sign-in, invitations | Done |
| Overview | Counts, Needs attention, Coming up (`/overview`) | Done |
| Find anything with Search | Ctrl + K, what it finds and starts | Done |
| Tables | Columns, Layout, filters, export | Done |
| Applications lists | ELC, primary and secondary lists, columns, layout (`/applications*`) | Done |
| The application quick view | Needs attention, choices, status changes, notes, start date, assigned to, tags, activity | Done |
| Statuses | Every application and choice status and what moves it | Done |
| Matching and placing | Run matching, the result, checks before placing, placing and granting, emails sent | Done |
| Refusing a choice | Reasons for refusal and the wording parents see | Done |
| Acting on several applications | Apply an action, bulk progress, rescore, request funding | Done |
| Bulk upload | Nursery, primary and secondary uploads, the sample file, fixing rows | Done |
| Start an application for a family | Staff-started applications, prescribed choices | Done |
| Children | The Children list, a child's page, logs, duplicates and merging, payments (`/children`) | Done |
| Acting for a parent | Impersonation and what you can and can't do | Done |
| Locations | Nurseries and schools, sessions, capacity, resources, closures, funded hours (`/locations/*`) | Done |
| Extra hours | Products, prices and price schedules, availability, bookings for a child (`/extra-hours-bookings`) | Done |
| Messaging | Lists, filters, assigning, closing and reopening, cohorts (`/messaging`) | Done |
| Reports | One section per report: what it shows, its options, how to read it (`/reporting/*`) | Done |
| Query Builder | Building, running, saving and exporting a query | Done |
| Waiting lists | Ordered waiting lists: ranking, offering a place (`/waiting-lists`, each location's **Waiting List** tab) | Done |
| Platform users | Inviting staff, roles (`/platform-users/*`). User groups are gone | Done |
| Settings | One page per settings area: organisation details and branding, catchment areas, week models, school years, session types, ratios, location grouping, cohorts, application forms, application tags, emails, refusal reasons (`/settings/*`) | Done |

### Partner providers

| Page | Covers | Status |
| --- | --- | --- |
| Partner provider guide | Signing in, the funding list, confirming details and hours, your nursery's details, closure days (`/partner-provider/*`) | Done |

### Reference

| Page | Covers | Status |
| --- | --- | --- |
| Glossary | ELC, cohort, intake, week model, session type, split placement, catchment, placing request, and the rest | Done |
| Rules at a glance | The rules from the pages above in one place, marking which are council settings | Done |
| Browsers and devices | Supported browsers, phones, what older browsers get | Done |
| FAQ | Rewrite for both audiences, plain words | Done |

## Existing pages

Every existing page moves into the structure above and is rewritten in the new style, with new screenshots. Old screenshots show the old version of Admit: replace them all. Take out "BENH" in favour of "extra hours", and Title Case headings in favour of sentence case.

## Decided

- **Release date:** not set; the new version of Admit goes out in the coming weeks (Josh, 30 November 2026). The Knowledge Base goes public with it.
- **Reports built for West Lothian** (Applications by School, Nursery Capacity by Pattern, Nursery Applications by Location) are available to every council: document them like any other report (Josh, 30 November 2026).
- **Partner providers get one page** (Josh, 30 November 2026).
- **Parents can apply online in production** (Josh, 30 November 2026): the parent pages describe applying.
- **Review:** each section is drafted on its own pull request into `develop`, with a Vercel share link, and reviewed by David through that section's Linear ticket (GA-7196 parents, GA-7197 staff, GA-7198 partner providers, GA-7199 reference). His feedback is made on the same pull request before it merges (Josh, 30 November 2026).

- **Starlight, hosted on Vercel** (Josh, 30 November 2026). The site moved from Docusaurus to Starlight on this branch. Vercel builds the previews now; `kb.admit.app` moves from Netlify to Vercel when the new version is released.
- **Josh's agent drafts, David reviews** (Josh, 30 November 2026).
- **Screenshots come from an Admit organisation on dev**, with made-up data modelled on West Lothian's set-up (Josh, 30 November 2026).

- **The Knowledge Base is for staff.** Only the staff site links to it (`kb.admit.app`), and that stays (Josh, 27 November 2026). The parent pages are written for parents all the same, so councils can send or copy them to families, and so staff can see what parents see.

## December refresh (13 December 2026)

Every page was drafted by 8 December. This pass checked them against admit-web `develop` (`5ef12aa01`) and the demo council, and retook every screenshot. David reviews the result.

| What changed in Admit | Pages |
| --- | --- |
| User groups removed: roles decide what staff can do | Platform users (renamed), FAQ, glossary, rules at a glance, and the "You need…" line on each staff and Settings page |
| Ordered waiting lists | Waiting lists (new), organisation details, locations, the application quick view, statuses, matching and placing, glossary, rules at a glance, FAQ |
| Catchment areas and wards from the council's records | Catchment areas, locations, application forms, the application quick view, applications lists, overview, reports, children, apply for a place, glossary |
| Extra hours can be switched off; which ways to pay are offered | Organisation details, extra hours, pay for extra hours, rules at a glance |
| Holding sessions while families book | Organisation details, book extra hours, glossary |
| Year stages on school applications | Start an application for a family, the application quick view, apply for a place, after you apply, rules at a glance |
| Closing a day with bookings on it | Locations, school years, rules at a glance |
| Merging children | Children |
| Query Builder columns, exports as zip files | Query Builder, reports, locations, extra hours |
| Sign in with mygovscot myaccount, cookie choices | Create an account, your account, two-factor authentication, sign in |
| Signed out after 30 minutes (staff) or 2 hours (parents) without use (GA-358, 14 December) | Sign in, create an account, partner provider guide, rules at a glance |

## Mid-December refresh (16 December 2026)

A check of every pull request merged into `develop` from 13 to 16 December (admit-web `4b2b16fb3`, admit-backend `17f8aa6ca`). It updates the rules and labels that no longer matched. Everything was read in the code; nothing was seen in the app.

| What changed in Admit | Pages |
| --- | --- |
| **Check your answers** is the last step, and parents submit there (GA-6978) | Apply for a place, after you apply |
| Documents can follow later, with a setting for each form (GA-6982) | Application forms, apply for a place, after you apply, home, school years, rules at a glance |
| Staff verify documents or send them back (GA-6983) | The application quick view, after you apply, home, emails, rules at a glance |
| Emails when an application is sent, unfinished or missing a document (GA-6981, GA-6983) | Emails, apply for a place, rules at a glance |
| Help with each question, and required questions of the council's own (GA-6979) | Application forms, apply for a place |
| Marks for supporting information, and an icon for each mark (GA-7495) | The application quick view, applications lists |
| Waiting lists: the **Children** tab, exports, **Not yet matched**, full scores, matching leaves out pending offers | Waiting lists, matching and placing, rules at a glance |
| Conversations read as a chat; parents see status changes only; search finds a reference (GA-7203, GA-7228, GA-7246) | Messaging, messages, rules at a glance |
| School years and cohorts in use can't be deleted (GA-7243) | School years, cohorts, rules at a glance |
| Each council's extra hours notice periods (GA-7514) | Rules at a glance, FAQ (the other pages had it) |
| Who can change a contact's email (GA-7220) | Children, trusted contacts, rules at a glance |
| Progression emails are opt-in; catchment files that match nothing are refused; who a placed application waits on (GA-7246) | Acting on several applications, catchment areas, the application quick view, overview, rules at a glance |
| School uploads read dates day first, and skipped rows add nothing (GA-7356) | Bulk upload |
| Tabs and a list to switch child (GA-7295); the password bar (GA-7277); Coming up opens its day (GA-7247) | Your child's details, after you apply, session calendar, create an account, home |
| One weekly maximum for a week across two terms (GA-5090) | Rules at a glance |

Ratios said they can't be deleted. The code deletes one that no location uses, so the sentence is gone.

### Screenshots to retake

- **Apply for a place**: `steps` and `phone` show the old step list and **Back to home**. `before-you-submit` was removed; take one of **Check your answers** in its place.
- **After you apply**: `processing`, `granted`. **Home**: `home-page`, `home-phone`. **Your child's details**: `page`. They show the old way to switch child.
- **Messages** and **Messaging**: the conversation, and the new message form (with **Who can see this conversation?**, GA-7253). **Create an account**: `form` (the old password rules).
- **Waiting lists**: all of them, and a new one of **Children**.
- **The application quick view**: `leo`. `waiting-on-parent` was removed: a placed application now waits on staff. Add one of **Documents**. **Applications lists**: `elc`, `primary`.
- **Application forms**: new ones of **Documents** and **Help with each question**. **Emails**: `list`.
- **Refusal reasons**: `list`, a new one. **Refusing a choice**: `reasons` was removed, as it showed the old dialog. Take both once dev has admit-web #2514, then add them to the pages.

## Refusal reasons (25 December 2026, GA-7013)

Councils write their own reasons for refusal. New page: Refusal reasons. Changed: Refusing a choice, rules at a glance. Seen in the app against a local build of the API, not on dev. Checked in the code only: the limits, and what a colleague sees when the list changes under them.

## Open questions (for Josh)

- (none: answered 30 November 2026, see Decided)

## Late December refresh (25 December 2026)

A check of every pull request merged into `develop` after the mid-December refresh (admit-web up to `31bbd6545`, admit-backend up to `dfc02a914`): 73 and 105. The full list, with what each one changed, is on the pull request. Rules and labels were read in the code, and the screens listed under Screenshots were seen in the app. No page had every step done, so none has a new `lastVerified`.

| What changed in Admit | Pages |
| --- | --- |
| Transfer a child to another nursery during the year (GA-7010, GA-7542) | The application quick view, statuses, applications lists, locations, emails, after you apply, partner provider guide, glossary, rules at a glance |
| Move a nursery application to another school year (GA-7009) | Children, emails, rules at a glance |
| Freeze one intake, or the year, before the deadline (GA-7015) | School years, after you apply, rules at a glance, FAQ |
| Match by cohort and intake, and past runs (GA-7015); the flexible step only fits in children with no place (GA-7753) | Matching and placing, rules at a glance |
| Remove a choice that holds a place (GA-7038); Not placed goes back to Submitted | The application quick view, statuses, rules at a glance |
| Primary and secondary uploads use the nursery steps, and Upload history (GA-7023, GA-7024, GA-7027) | Bulk upload (rewritten), applications lists |
| Signing up doesn't give a parent the child: they claim it (GA-7018, GA-7106) | Bulk upload, children, glossary |
| Trusted contacts when a child changes parent, and what each kind of access shows (GA-7106, GA-7108) | Children, the application quick view, trusted contacts, rules at a glance |
| Duplicates: all stages, date of birth and first name, granted places (GA-483, GA-7016, GA-7537) | Children, glossary, rules at a glance |
| A new date of birth asks for the ratio (GA-6992); where an address was checked | Children |
| Who can open Settings, forms, areas, All Children and the Funded Hours Report (GA-7254, GA-7255, GA-7107) | Platform users, application forms, location grouping, children, reports, locations |
| Staff limited to some locations see only what belongs there (GA-7107, GA-7239) | Platform users, messaging, children, bulk upload, reports |
| Extra Question Answers report (GA-7012); at least one column in Query Builder (GA-7747) | Reports, Query Builder |
| Full and over capacity, and session types in use (GA-7030, GA-7521) | Locations, start an application for a family |
| Confirmation and reset links, and an account at another council (GA-7106, GA-7524, GA-7659) | Create an account, sign in, rules at a glance |
| Parents open **Your account** and **Log out** from one menu (GA-7562); **What you can do next** | Home, your account, create an account, two-factor authentication |

Waiting on another pull request, so the lines don't clash:

- **Platform users**: Reset MFA also makes the person choose a new password (GA-7221). #26 changes that line. Add it once #26 has merged.
- **Reports**: nothing about who can try out changes in Capacity Planning. #21 has it.

### Screenshots

Retaken on 25 December against the demo council, on admit-web `31bbd6545`. These are done, so ignore them in the mid-December list above:

- **Home**: both. **After you apply**: all four. **Apply for a place**: `steps`.
- **Applications lists**: both. **The application quick view**: `leo`, and a new `transfer`. **Children**: `list`, and a new `change-school-year`. **Matching and placing**: `run-matching`, and a new `advanced`. **Waiting lists**: the council's, a location's, `why-here` and `accept`.
- **Locations**: `resources`. **Reports**: `list`. **School years**: `intake`. **Emails**: `list`.

`bulk-upload-school` was removed: all three lists use the same dialog. Choosing a child in the capture script now uses the list, not tabs.

Still to take:

- **Your child's details**: `page`. The step that chooses a child worked for the other pages, but not for this one.
- **Waiting lists**: a new one of **Children**, and `location` again: its rows now have one button and a menu (admit-web #2535).
- **Apply for a place**: **Check your answers**. **Create an account**: `form`. **Application forms**: **Documents** and **Help with each question**. **The application quick view**: **Documents**.
- **Messages** and **Messaging**: after #25 has merged.
- The demo council has nothing to show for these yet: **Upload history** and a checked upload file, **Transfer arranged** and a parent's view of a move, **Past runs**, frozen applications as a parent sees them, and the **Extra Question Answers** report.
- **Query Builder**: `results` (**Columns** is in the table's toolbar; it needs **Step by step** first, see #23). **Book extra hours** and **Cancel extra hours**: the status and **Cancel** moved on each booking. **Extra hours** (staff) and the other reports: look for changed colours.

## Unconfirmed

Anything written from the code or the changelog but not yet seen in the app. Clear each item before release.

Not seen on 13 December 2026, because the demo council can't show it:

- **Councils that look addresses up from their own records** (catchment areas, locations, children, the application quick view, applications lists, overview, apply for a place, reports): where the answers came from, **Wards**, **Your catchment schools**, **Your ward**, and **We couldn't look up this address**. The demo council uses uploaded maps and has none uploaded.
- **Applying the changes after "Look up again"** (catchment areas): the section was seen, but no check was run.
- **Merging children** (children): nothing in the demo council is flagged as a duplicate, so the **Merge these children?** dialog was read in admit-web (`src/locales/en/staffApplications.json`).
- **Sign in with mygovscot myaccount** (create an account, your account, two-factor authentication): no council has it on yet.
- **Bulk upload's "things to check before you import"** (bulk upload): no file was uploaded.
- **There's no way to pay online yet** and ePay Capita's nightly payments (pay for extra hours, rules at a glance).

Not seen on 25 December 2026 (read in the code only):

- Everything in the **Late December refresh** table above, except the screens listed under its Screenshots.
- **Signing out when unused** (GA-358) has merged since the note below was written, so those pages match Admit again. Still not timed in the app.
- **Baptism on a school upload**, and a choice allocated in the file with no room for it (bulk upload): no file was uploaded.
- **What a trusted contact sees with only one kind of access** (trusted contacts): read in the API's rules, not signed in as one.

Not seen on 16 December 2026 (read in the code only):

- Everything in the **Mid-December refresh** table above.
- **Signing out after 30 minutes or 2 hours** (GA-358: sign in, create an account, partner provider guide, rules at a glance). Those pages are ahead of Admit: admit-web #2341 and admit-backend #2551 hadn't merged on 16 December.
- **Shared conversations** (messages, messaging, GA-7253): opening files in one, and that someone given access later sees it from the start. Both are checked in code and tests only, not yet on dev.

Left out on purpose: Welsh. Dev offers it to every council, but no live council does.
