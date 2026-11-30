// Reference pages' screenshots: what each shot's fields mean is in capture/README.md.

export const SHOTS = [
  {
    // The notice a browser below Admit's floor gets (admit-web index.html). It looks for the CSS
    // the pages need, not the browser's name, so the shot hides one of those features from the
    // page's check (`:has()`, missing before Firefox 121 and Safari 15.4) and reloads. Only the
    // check is told; the page itself still draws in a current Chromium, so the shot crops to
    // the notice.
    page: 'reference/browsers-and-devices',
    name: 'old-browser-notice',
    as: 'parent:rahman',
    path: '/',
    viewport: 'phone',
    crop: '#unsupported-browser',
    steps: async (page) => {
      await page.addInitScript(() => {
        const supports = CSS.supports.bind(CSS);
        CSS.supports = (...args) => (String(args.at(-1)).includes(':has(') ? false : supports(...args));
      });
      await page.reload();
      await page.locator('#unsupported-browser').getByText('Your browser is too old for this service').waitFor();
    },
  },
];
