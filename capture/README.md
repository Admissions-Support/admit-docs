# Screenshots and clips

Every image and clip in the Knowledge Base is declared in `capture/shots/`, one file per section
(`parents.mjs`, `staff-applications.mjs`, `staff-setup.mjs`, `partner-providers.mjs`, `reference.mjs`), each exporting `SHOTS`.
`npm run capture` takes them all; `npm run capture -- <page or id>` takes some. How the run works,
and what to do when a shot fails: `UPDATING.md`, step 4.

A shot is an object:

  page      the page's path under src/content/docs, without .md(x): the image is saved as
            src/content/docs/<page's folder>/img/<page's file name>-<name>.png (or .mp4)
  name      what it shows, in a few words with dashes
  as        whose screen: 'admin', a staff key from demo/data.mjs STAFF ('nursery', 'school',
            'readonly', 'partner', 'officer'), 'parent:<family key>' or 'trustee:<family key>'
  path      where in Admit to start (staff and parent sites are told apart by `as`)
  steps     optional: async (page) => { ... } the steps the page describes, with Playwright,
            using what a person sees (roles and labels), never CSS classes
  crop      optional: a selector to crop to; the whole window when left out
  viewport  'desktop' (default, 1440 × 900) or 'phone' (390 × 844)
  video     true for a short silent clip of the steps instead of a screenshot
  keepWhatsNew  true to leave the "What's new" card showing (it is dismissed otherwise)

Who is who in the demo council, and what state each child is in: UPDATING.md.

Two capture runs can go at once (for two sections): give each its own port,
`ADMIT_WEB_PORT=8092 npm run capture -- staff/`.

`ADMIT_API_URL=http://localhost:<port>` points the app and the scripts at an admit-backend running on
this machine with dev's settings (same database, same accounts), for checking a backend change dev
doesn't run yet. admit-web's `verify-admit` skill uses it. Publish only screenshots taken against
dev's API, which runs what councils will get.
