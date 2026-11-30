// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import starlightLlmsTxt from 'starlight-llms-txt';

export default defineConfig({
  site: 'https://kb.admit.app',
  integrations: [
    starlight({
      title: 'Admit Knowledge Base',
      description: 'How to use Admit, for council staff, parents and carers, and partner providers.',
      logo: { src: './src/assets/logo.svg', replacesTitle: true },
      favicon: '/favicon.ico',
      defaultLocale: 'root',
      locales: { root: { label: 'English', lang: 'en-GB' } },
      customCss: ['./src/styles/custom.css'],
      lastUpdated: true,
      sidebar: [
        { label: 'Introduction', link: '/' },
        { label: 'Parents and carers', items: [{ autogenerate: { directory: 'parents' } }] },
        { label: 'Council staff', items: [{ autogenerate: { directory: 'staff' } }] },
        { label: 'Reference', items: [{ autogenerate: { directory: 'reference' } }] },
      ],
      plugins: [starlightLinksValidator(), starlightLlmsTxt()],
    }),
  ],
});
