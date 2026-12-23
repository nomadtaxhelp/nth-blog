import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    slug: z.string(),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default('felix'),
    category: z.enum(['paraguay', 'tax-residency', 'us-llc']),
    tags: z.array(z.string()).default([]),
    heroImage: z.string().optional(),
    heroAlt: z.string().optional(),
    readingTime: z.number().optional(),
    // A film is either our own file (contentUrl + captions) or a YouTube film (youtubeId), shown with a
    // click-to-load player and its chapter list.
    video: z.object({
      title: z.string(),
      description: z.string(),
      contentUrl: z.string().url().optional(),
      youtubeId: z.string().regex(/^[\w-]{11}$/).optional(),
      poster: z.string().url(),
      captions: z.string().url().optional(),
      visualGuide: z.boolean().optional(),
      uploadDate: z.coerce.date(),
      duration: z.string().regex(/^PT(\d+M)?(\d+S)?$/),
      chapters: z.array(z.object({ start: z.number().int().nonnegative(), title: z.string() })).optional(),
      note: z.string().optional(),
    }).refine((video) => Boolean(video.youtubeId) !== Boolean(video.contentUrl), 'a video is either a YouTube film or our own file')
      .refine((video) => Boolean(video.youtubeId) || Boolean(video.captions), 'our own file needs captions')
      .optional(),
    answerCapsule: z.string().optional(),
    dataset: z.object({ name: z.string(), description: z.string(), temporalCoverage: z.string(), file: z.string().optional() }).optional(),
    sources: z.array(z.object({ name: z.string(), url: z.string().url() })).default([]),
    faqItems: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .optional(),
    contentUpgrade: z.string().optional(),
    howToSteps: z
      .array(
        z.object({
          name: z.string(),
          text: z.string(),
        })
      )
      .optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

const upgrades = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/upgrades' }),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    pdfUrl: z.string().optional(),
    brevoListId: z.string().optional(),
    thumbnailUrl: z.string().optional(),
  }),
});

export const collections = { posts, upgrades };
