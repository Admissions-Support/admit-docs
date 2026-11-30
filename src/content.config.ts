import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

/**
 * Every page says who it is for and which pages of Admit it describes. The
 * build fails on a page without them. `appRoutes` lets a release name the
 * pages it may have changed; `lastVerified` is the day someone (or the
 * capture script) last did every step on the page in the app.
 */
const pageFields = z.object({
  audience: z.enum(['parents', 'staff', 'partner-providers', 'everyone']),
  appRoutes: z.array(z.string().startsWith('/')),
  lastVerified: z.coerce.date().optional(),
});

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: pageFields }),
  }),
};
