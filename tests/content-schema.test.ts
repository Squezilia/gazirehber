import { describe, expect, it } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { z } from 'zod'

const REPO_ROOT = path.resolve(import.meta.dir, '..')
const CONTENT_DIR = path.join(REPO_ROOT, 'content')

const ASCII_KEBAB_STEM_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const UNICODE_EMOJI_RE = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)/u

/**
 * Schemas mirrored directly from `content.config.ts` so content validation
 * runs under `bun test` without requiring Nuxt runtime initialization.
 */
const rehberSchema = z.object({
  title: z.string(),
  description: z.string(),
  category: z.enum(['yeni-baslayanlar', 'burokrasi', 'kampus', 'akademik']),
  officialUrl: z.string().url().optional(),
  tags: z.array(z.string()).default([]),
  updatedAt: z.string().optional(),
})

const topluluklarSchema = z.object({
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
})

const baglantilarSchema = z.object({
  title: z.string(),
  description: z.string(),
  url: z.string().url(),
  category: z.enum(['akademik', 'kampus', 'fakulte', 'burokrasi']),
  featured: z.boolean().default(false),
  order: z.number().int().optional(),
})

const uygulamalarSchema = z.object({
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
})

/** Scan files inside a content subdirectory; returns [] if the directory is missing or empty. */
function scanCollectionFiles(collection: string, pattern: string): string[] {
  const dir = path.join(CONTENT_DIR, collection)
  if (!existsSync(dir)) {
    return []
  }
  return Array.from(new Bun.Glob(pattern).scanSync({ cwd: dir })).sort()
}

/** Extract and parse YAML frontmatter from a Markdown guide file. */
function parseMarkdownFrontmatter(raw: string, fileLabel: string): Record<string, unknown> {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!match || match[1] === undefined) {
    throw new Error(`${fileLabel}: missing YAML frontmatter block`)
  }
  const parsed = Bun.YAML.parse(match[1])
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`${fileLabel}: frontmatter must parse to a YAML mapping`)
  }
  return parsed as Record<string, unknown>
}

/** Assert lowercase ASCII kebab-case path segments and zero Unicode emojis in file content. */
function assertSlugAndNoEmojis(relPath: string, raw: string, ext: '.md' | '.yml'): void {
  const segments = relPath.split(/[\\/]/)
  const lastIdx = segments.length - 1
  for (let i = 0; i < segments.length; i++) {
    const rawSegment = segments[i]!
    const segment = i === lastIdx ? path.basename(rawSegment, ext) : rawSegment
    expect(
      ASCII_KEBAB_STEM_RE.test(segment),
      `${relPath}: segment "${segment}" must be lowercase ASCII kebab-case without Turkish characters`,
    ).toBe(true)
  }

  const emojiMatch = raw.match(UNICODE_EMOJI_RE)
  expect(
    emojiMatch,
    `${relPath}: contains prohibited Unicode emoji "${emojiMatch?.[0] ?? ''}"`,
  ).toBeNull()
}

interface YamlCollectionSpec {
  name: string
  schema: z.ZodTypeAny
}

const YAML_COLLECTIONS: YamlCollectionSpec[] = [
  { name: 'topluluklar', schema: topluluklarSchema },
  { name: 'baglantilar', schema: baglantilarSchema },
  { name: 'uygulamalar', schema: uygulamalarSchema },
]

describe('content collection validation', () => {
  it('validates content/rehber/**/*.md filenames, zero-emoji rule, and frontmatter schema', () => {
    const files = scanCollectionFiles('rehber', '**/*.md')
    expect(Array.isArray(files)).toBe(true)

    for (const relPath of files) {
      const fullPath = path.join(CONTENT_DIR, 'rehber', relPath)
      const raw = readFileSync(fullPath, 'utf8')
      assertSlugAndNoEmojis(relPath, raw, '.md')

      const frontmatter = parseMarkdownFrontmatter(raw, `content/rehber/${relPath}`)
      const result = rehberSchema.safeParse(frontmatter)
      expect(
        result.success,
        `content/rehber/${relPath}: ${result.success ? '' : result.error.message}`,
      ).toBe(true)
    }
  })

  for (const { name, schema } of YAML_COLLECTIONS) {
    it(`validates content/${name}/**/*.yml filenames, zero-emoji rule, and YAML schema`, () => {
      const files = scanCollectionFiles(name, '**/*.yml')
      expect(Array.isArray(files)).toBe(true)

      for (const relPath of files) {
        const fullPath = path.join(CONTENT_DIR, name, relPath)
        const raw = readFileSync(fullPath, 'utf8')
        assertSlugAndNoEmojis(relPath, raw, '.yml')

        const parsed = Bun.YAML.parse(raw)
        const result = schema.safeParse(parsed)
        expect(
          result.success,
          `content/${name}/${relPath}: ${result.success ? '' : result.error.message}`,
        ).toBe(true)
      }
    })
  }
})

describe('content validation guardrails', () => {
  it('rejects Turkish characters, uppercase, underscores, and emojis in slug/content checks', () => {
    expect(ASCII_KEBAB_STEM_RE.test('dilekce-ve-mazeret-sinavi')).toBe(true)
    expect(ASCII_KEBAB_STEM_RE.test('dilekçe-sınavı')).toBe(false)
    expect(ASCII_KEBAB_STEM_RE.test('OBS-Rehberi')).toBe(false)
    expect(ASCII_KEBAB_STEM_RE.test('obs_rehberi')).toBe(false)

    expect(UNICODE_EMOJI_RE.test('Gazi Üniversitesi çğıöşü · —')).toBe(false)
    expect(UNICODE_EMOJI_RE.test('Gazi Rehber 🔥')).toBe(true)
    expect(UNICODE_EMOJI_RE.test('Dikkat ❤️')).toBe(true)
  })
})
