import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        banner: image().optional(),
        bannerAlt: z.string().optional(),
        focus: z.enum(['center','top','bottom','left','right','top left','top right','bottom left','bottom right']).default('center'),
        date: z.coerce.date(),
        endDate: z.coerce.date().optional(),
        time: z.string().optional(),
        location: z.string().optional(),
        summary: z.string(),
        link: z.string().optional(),
      })
      .refine((d) => !d.banner || (d.bannerAlt && d.bannerAlt.trim() !== ''), {
        message: 'Add bannerAlt (a short description of the banner image) whenever a banner is used.',
        path: ['bannerAlt'],
      }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: ({ image }) =>
    z
      .object({
      title: z.string(),
      date: z.coerce.date(),
      summary: z.string(),
      updated: z.coerce.date().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      focus: z.enum(['center','top','bottom','left','right','top left','top right','bottom left','bottom right']).default('center'),
      })
    .refine((d) => !d.image || (d.imageAlt && d.imageAlt.trim() !== ''), {
      message: 'Add imageAlt (a short description of the photo) whenever a news image is used.',
      path: ['imageAlt'],
    }),
});

const programs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/programs' }),
  schema: ({ image }) =>
    z.object({
    title: z.string(),
    banner: image().optional(),
    bannerAlt: z.string().optional(),
    focus: z.enum(['center','top','bottom','left','right','top left','top right','bottom left','bottom right']).default('center'),
    order: z.number().default(10),
    summary: z.string(),
    who: z.string().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    when: z.string().optional(),
    cost: z.string().optional(),
  })
    .refine((d) => !d.banner || (d.bannerAlt && d.bannerAlt.trim() !== ''), {
      message: 'Add bannerAlt (a short description of the banner image) whenever a banner is used.',
      path: ['bannerAlt'],
    }),
});

const results = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/results' }),
  schema: z.object({
    title: z.string(),
    year: z.number(),
    date: z.coerce.date(),
    summary: z.string(),
    individualResults: z.number().optional(),
    teamResults: z.number().optional(),
    swimmers: z.number().optional(),
    pointscoreTitle: z.string().optional(),
    pointscoreNote: z.string().optional(),
    pointscore: z
      .array(
        z.object({
          club: z.string(),
          women: z.number().optional(),
          men: z.number().optional(),
          teams: z.number().optional(),
          total: z.number(),
        }),
      )
      .optional(),
  }),
});

const sponsors = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/sponsors' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      tier: z.enum(['Principal', 'Major', 'Supporter']).default('Supporter'),
      url: z.string().url().optional(),
      logo: image().optional(),
    }),
});

const committee = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/committee' }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    order: z.number().default(10),
  }),
});

const gallery = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/gallery' }),
  schema: ({ image }) =>
    z.object({
      caption: z.string(),
      image: image().optional(),
      focus: z.enum(['center','top','bottom','left','right','top left','top right','bottom left','bottom right']).default('center'),
      order: z.number().default(10),
    }),
});

export const collections = { events, news, programs, results, sponsors, committee, gallery };
