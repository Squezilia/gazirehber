import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'bun:test'
import {
  CONTENT_CACHE_CONTROL,
  extractClubSlug,
  findClubBySlug,
  normalizeClubSlug,
  normalizeRehberSlug,
} from '../server/utils/content'

function collectSourceFiles(dir: string): string[] {
  const results: string[] = []
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry)
    const stat = statSync(fullPath)
    if (stat.isDirectory()) {
      results.push(...collectSourceFiles(fullPath))
    }
    else if (/\.(vue|ts|js|mjs)$/.test(entry)) {
      results.push(fullPath)
    }
  }
  return results
}

describe('server/utils/content slug normalization & lookup', () => {
  it('exposes public cache-control policy for read-only content APIs', () => {
    expect(CONTENT_CACHE_CONTROL).toContain('public')
    expect(CONTENT_CACHE_CONTROL).toContain('stale-while-revalidate')
  })

  it('normalizes valid rehber slugs including nested paths and trailing slashes', () => {
    expect(normalizeRehberSlug('obs-bys-rehberi')).toBe('obs-bys-rehberi')
    expect(normalizeRehberSlug('/obs-bys-rehberi/')).toBe('obs-bys-rehberi')
    expect(normalizeRehberSlug('akademik/ders-kaydi')).toBe('akademik/ders-kaydi')
    expect(normalizeRehberSlug('obs-bys-rehberi%2F')).toBe('obs-bys-rehberi')
  })

  it('rejects empty, malformed, traversal, or unsafe rehber slugs', () => {
    expect(normalizeRehberSlug(undefined)).toBeNull()
    expect(normalizeRehberSlug('')).toBeNull()
    expect(normalizeRehberSlug('/')).toBeNull()
    expect(normalizeRehberSlug('../secret')).toBeNull()
    expect(normalizeRehberSlug('obs/../../etc/passwd')).toBeNull()
    expect(normalizeRehberSlug('obs//double')).toBeNull()
    expect(normalizeRehberSlug("obs' OR '1'='1")).toBeNull()
    expect(normalizeRehberSlug('%E0%A4%A')).toBeNull()
    expect(normalizeRehberSlug('obs\\windows')).toBeNull()
  })

  it('normalizes valid club slugs and rejects multi-segment or unsafe values', () => {
    expect(normalizeClubSlug('bilgisayar-toplulugu')).toBe('bilgisayar-toplulugu')
    expect(normalizeClubSlug('/bilgisayar-toplulugu/')).toBe('bilgisayar-toplulugu')
    expect(normalizeClubSlug('nested/club')).toBeNull()
    expect(normalizeClubSlug('../club')).toBeNull()
    expect(normalizeClubSlug("club'; DROP TABLE")).toBeNull()
    expect(normalizeClubSlug('')).toBeNull()
    expect(normalizeClubSlug('%E0%A4%A')).toBeNull()
  })

  it('extracts club slugs and resolves clubs by stem or id', () => {
    const clubs = [
      { stem: 'topluluklar/bilgisayar-toplulugu', id: 'topluluklar/topluluklar/bilgisayar-toplulugu.yml', name: 'Gazi Bilgisayar' },
      { id: 'topluluklar/ieee-gazi.yaml', name: 'IEEE Gazi' },
    ]

    expect(extractClubSlug(clubs[0]!)).toBe('bilgisayar-toplulugu')
    expect(extractClubSlug(clubs[1]!)).toBe('ieee-gazi')
    expect(findClubBySlug(clubs, 'bilgisayar-toplulugu')?.name).toBe('Gazi Bilgisayar')
    expect(findClubBySlug(clubs, 'ieee-gazi')?.name).toBe('IEEE Gazi')
    expect(findClubBySlug(clubs, 'nonexistent')).toBeUndefined()
  })
})

describe('client sqlite3.wasm regression guard', () => {
  it('forbids client-side @nuxt/content queryCollection* calls under app/', () => {
    const appDir = join(process.cwd(), 'app')
    const files = collectSourceFiles(appDir)
    const forbiddenPattern = /\b(queryCollection|queryCollectionSearchSections|queryCollectionNavigation|queryCollectionItemSurroundings|useSearchCollection)\s*\(/

    const offenders: string[] = []
    for (const file of files) {
      const source = readFileSync(file, 'utf8')
      if (forbiddenPattern.test(source)) {
        offenders.push(file)
      }
    }

    expect(offenders).toEqual([])
  })
})
