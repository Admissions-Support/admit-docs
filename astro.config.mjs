// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import starlightLlmsTxt from 'starlight-llms-txt';

export default defineConfig({
  site: 'https://kb.admit.app',
  // The Docusaurus site's addresses, so old links and bookmarks still land somewhere
  redirects: {
    '/docs': '/',
    '/docs/intro': '/',
    '/docs/faq': '/reference/faq/',
    '/docs/category/authentication': '/staff/sign-in/',
    '/docs/authentication/la-stafff': '/staff/sign-in/',
    '/docs/authentication/parents': '/parents/create-an-account/',
    '/docs/category/buy-extra-hours': '/staff/extra-hours/',
    '/docs/benh/benh': '/staff/extra-hours/',
    '/docs/benh/bookings': '/parents/book-extra-hours/',
    '/docs/benh/reports': '/staff/reports/',
    '/docs/category/settings': '/staff/settings/school-year/',
    '/docs/Settings-pages/application-forms': '/staff/settings/application-forms/',
    '/docs/Settings-pages/school-year': '/staff/settings/school-year/',
    '/docs/Settings-pages/session-type': '/staff/settings/session-type/',
    '/docs/Settings-pages/structural-elements': '/staff/settings/structural-elements/',
  },
  integrations: [
    starlight({
      title: 'Admit Knowledge Base',
      description:
        'Step-by-step help with Admit for council staff, parents and carers, and partner providers.',
      favicon: '/favicon.svg',
      head: [
        { tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '32x32' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
        {
          tag: 'meta',
          attrs: { name: 'theme-color', content: '#faf8f4', media: '(prefers-color-scheme: light)' },
        },
        {
          tag: 'meta',
          attrs: { name: 'theme-color', content: '#1f1e1c', media: '(prefers-color-scheme: dark)' },
        },
      ],
      defaultLocale: 'root',
      locales: { root: { label: 'English', lang: 'en-GB' } },
      customCss: ['./src/styles/custom.css'],
      components: {
        SiteTitle: './src/components/SiteTitle.astro',
        Footer: './src/components/Footer.astro',
      },
      social: [{ icon: 'email', label: 'Email support', href: 'mailto:support@admit.app' }],
      lastUpdated: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      expressiveCode: {
        themes: ['github-dark-default', 'github-light'],
        styleOverrides: { borderRadius: '0.75rem' },
      },
      sidebar: [
        { label: 'Council staff', items: [{ autogenerate: { directory: 'staff' } }] },
        { label: 'Parents and carers', items: [{ autogenerate: { directory: 'parents' } }] },
        { label: 'Partner providers', items: [{ autogenerate: { directory: 'partner-providers' } }] },
        { label: 'Reference', items: [{ autogenerate: { directory: 'reference' } }] },
      ],
      plugins: [starlightLinksValidator(), starlightLlmsTxt()],
    }),
  ],
});
