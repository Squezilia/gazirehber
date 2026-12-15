import { describe, expect, it } from 'bun:test'
import { shouldNegotiatePath } from '../server/utils/plainText'
import {
  buildDynamicSitemapEntries,
  normalizeGuideSitemapPath,
  normalizeSitemapLastmod,
} from '../server/utils/sitemap'

describe('server/utils/sitemap', () => {
  it('validates ISO date strings and rejects malformed or calendar-rollover dates', () => {
    expect(normalizeSitemapLastmod('2026-12-15')).toBe('2026-12-15')
    expect(normalizeSitemapLastmod('2026-12-15T18:30:00Z')).toBe('2026-12-15T18:30:00Z')
    expect(normalizeSitemapLastmod(' 2026-09-01 ')).toBe('2026-09-01')

    expect(normalizeSitemapLastmod(undefined)).toBeUndefined()
    expect(normalizeSitemapLastmod(null)).toBeUndefined()
    expect(normalizeSitemapLastmod('')).toBeUndefined()
    expect(normalizeSitemapLastmod('2026-02-31')).toBeUndefined()
    expect(normalizeSitemapLastmod('15.12.2026')).toBeUndefined()
    expect(normalizeSitemapLastmod('not-a-date')).toBeUndefined()
  })

  it('normalizes rehber guide paths consistently', () => {
    expect(normalizeGuideSitemapPath('/rehber/obs-bys-rehberi')).toBe('/rehber/obs-bys-rehberi')
    expect(normalizeGuideSitemapPath('rehber/kampus-ulasim/')).toBe('/rehber/kampus-ulasim')
    expect(normalizeGuideSitemapPath('dilekce-surecleri')).toBe('/rehber/dilekce-surecleri')
    expect(normalizeGuideSitemapPath('')).toBeNull()
    expect(normalizeGuideSitemapPath(null)).toBeNull()
  })

  it('builds deduplicated, sorted sitemap entries for rehber guides and topluluklar clubs', () => {
    const entries = buildDynamicSitemapEntries({
      guides: [
        { path: '/rehber/obs-bys-rehberi', updatedAt: '2026-10-01' },
        { path: 'rehber/dilekce-surecleri/', updatedAt: 'invalid-date' },
        { path: '/rehber/obs-bys-rehberi', updatedAt: '2026-11-01' },
      ],
      clubs: [
        { stem: 'topluluklar/ieee-gazi', verifiedAt: '2026-09-20' },
        { id: 'topluluklar/topluluklar/bilgisayar-toplulugu.yml' },
        { stem: 'topluluklar/ieee-gazi', verifiedAt: '2026-10-10' },
      ],
    })

    expect(entries).toEqual([
      { loc: '/rehber/dilekce-surecleri' },
      { loc: '/rehber/obs-bys-rehberi', lastmod: '2026-10-01' },
      { loc: '/topluluklar/bilgisayar-toplulugu' },
      { loc: '/topluluklar/ieee-gazi', lastmod: '2026-09-20' },
    ])
  })

  it('returns an empty list when collections are empty', () => {
    expect(buildDynamicSitemapEntries({ guides: [], clubs: [] })).toEqual([])
  })
})

describe('plain-text middleware bypass for SEO routes', () => {
  it('never negotiates text/plain on robots.txt, sitemap routes, or sitemap API sources', () => {
    expect(shouldNegotiatePath('/robots.txt')).toBe(false)
    expect(shouldNegotiatePath('/sitemap.xml')).toBe(false)
    expect(shouldNegotiatePath('/sitemap_index.xml')).toBe(false)
    expect(shouldNegotiatePath('/__sitemap__/style.xsl')).toBe(false)
    expect(shouldNegotiatePath('/api/__sitemap__/urls')).toBe(false)
  })
})
