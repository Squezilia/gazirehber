import { defineContentConfig, defineCollection, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    rehber: defineCollection({
      type: 'page',
      source: 'rehber/**/*.md',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        category: z.enum(['yeni-baslayanlar', 'burokrasi', 'kampus', 'akademik']),
        officialUrl: z.string().url().optional(),
        tags: z.array(z.string()).default([]),
        updatedAt: z.string().optional(),
      }),
    }),
    topluluklar: defineCollection({
      type: 'data',
      source: 'topluluklar/**/*.yml',
      schema: z.object({
        name: z.string(),
        shortCode: z.string().max(3).optional(),
        category: z.string(),
        description: z.string(),
        about: z.string().optional(),
        tags: z.array(z.string()).default([]),
        isActive: z.boolean().default(true),
        verifiedTerm: z.string().optional(),
        verifiedAt: z.string().optional(),
        memberCount: z.string().optional(),
        meetingSchedule: z.string().optional(),
        campus: z.string().optional(),
        events: z.array(z.object({
          date: z.string(),
          title: z.string(),
          location: z.string(),
          status: z.enum(['upcoming', 'registration-open', 'completed']).default('upcoming'),
        })).default([]),
        links: z.object({
          instagram: z.string().url().optional(),
          website: z.string().url().optional(),
          whatsapp: z.string().url().optional(),
          discord: z.string().url().optional(),
          github: z.string().url().optional(),
          linkedin: z.string().url().optional(),
        }).optional(),
      }),
    }),
    baglantilar: defineCollection({
      type: 'data',
      source: 'baglantilar/**/*.yml',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        url: z.string().url(),
        category: z.enum(['akademik', 'kampus', 'fakulte', 'burokrasi']),
        featured: z.boolean().default(false),
        order: z.number().int().optional(),
      }),
    }),
    uygulamalar: defineCollection({
      type: 'data',
      source: 'uygulamalar/**/*.yml',
      schema: z.object({
        name: z.string(),
        developer: z.string(),
        description: z.string(),
        sourceType: z.enum(['student-oss', 'official']),
        status: z.enum(['aktif', 'gelistiriliyor', 'fikir']).default('aktif'),
        platforms: z.array(z.enum(['web', 'ios', 'android', 'telegram', 'rss', 'email'])).default(['web']),
        url: z.string().url().optional(),
        repoUrl: z.string().url().optional(),
        icon: z.string().optional(),
        badgeText: z.string().optional(),
        ctaLabel: z.string().default('Aracı Aç'),
      }),
    }),
  },
})
