// Every screenshot and clip in the Knowledge Base, declared next to the page that uses it.
//
//   page      the page's path under src/content/docs, without .md(x): the image is saved as
//             src/content/docs/<page's folder>/img/<page's file name>-<name>.png (or .mp4)
//   name      what it shows, in a few words with dashes
//   as        whose screen: 'admin', a staff key from demo/data.mjs STAFF ('nursery', 'school',
//             'readonly', 'partner', 'officer'), 'parent:<family key>' or 'trustee:<family key>'
//   path      where in Admit to start (staff and parent sites are told apart by `as`)
//   steps     optional: async (page) => { ... } the steps the page describes, with Playwright,
//             using what a person sees (roles and labels), never CSS classes
//   crop      optional: a selector to crop to; the whole window when left out
//   viewport  'desktop' (default, 1440 × 900) or 'phone' (390 × 844)
//   video     true for a short silent clip of the steps instead of a screenshot
//   keepWhatsNew  true to leave the "What's new" card showing (it is dismissed otherwise)
//
// Who is who in the demo council, and what state each child is in: UPDATING.md.

export const SHOTS = [
  {
    page: 'staff/overview',
    name: 'page',
    as: 'admin',
    path: '/overview',
  },
  {
    page: 'staff/locations',
    name: 'list',
    as: 'admin',
    path: '/locations',
    crop: 'main',
  },
  {
    page: 'parents/home',
    name: 'page',
    as: 'parent:rahman',
    path: '/',
  },
  {
    page: 'parents/home',
    name: 'phone',
    as: 'parent:rahman',
    path: '/',
    viewport: 'phone',
  },
];
