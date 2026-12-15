import { extractClubSlug } from './content'

export interface SitemapGuideRecord {
  path?: string | null
  updatedAt?: string | null
}

export interface SitemapClubRecord {
  id?: string
  stem?: string
  verifiedAt?: string | null
}

export interface SitemapEntry {
  loc: string
  lastmod?: string
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/

export function normalizeSitemapLastmod(value?: string | null): string | undefined {
  if (!value || typeof value !== 'string') {
    return undefined
  }

  const trimmed = value.trim()
  if (!ISO_DATE_PATTERN.test(trimmed)) {
    return undefined
  }

  const parsed = Date.parse(trimmed)
  if (Number.isNaN(parsed)) {
    return undefined
  }

  // Reject calendar rollovers such as 2026-02-31
  const datePart = trimmed.slice(0, 10)
  const isoDate = new Date(parsed).toISOString().slice(0, 10)
  if (trimmed.length === 10 && isoDate !== datePart) {
    return undefined
  }

  return trimmed
}

export function normalizeGuideSitemapPath(rawPath?: string | null): string | null {
  if (!rawPath || typeof rawPath !== 'string') {
    return null
  }

  const cleaned = rawPath.trim().replace(/^\/+|\/+$/g, '')
  if (!cleaned) {
    return null
  }

  return cleaned.startsWith('rehber/') ? `/${cleaned}` : `/rehber/${cleaned}`
}

export function buildDynamicSitemapEntries(params: {
  guides: SitemapGuideRecord[]
  clubs: SitemapClubRecord[]
}): SitemapEntry[] {
  const entriesByLoc = new Map<string, SitemapEntry>()

  for (const guide of params.guides) {
    const loc = normalizeGuideSitemapPath(guide.path)
    if (!loc || entriesByLoc.has(loc)) {
      continue
    }

    const lastmod = normalizeSitemapLastmod(guide.updatedAt)
    entriesByLoc.set(loc, lastmod ? { loc, lastmod } : { loc })
  }

  for (const club of params.clubs) {
    const slug = extractClubSlug(club).trim()
    if (!slug) {
      continue
    }

    const loc = `/topluluklar/${slug}`
    if (entriesByLoc.has(loc)) {
      continue
    }

    const lastmod = normalizeSitemapLastmod(club.verifiedAt)
    entriesByLoc.set(loc, lastmod ? { loc, lastmod } : { loc })
  }

  return [...entriesByLoc.values()].sort((a, b) => a.loc.localeCompare(b.loc))
}
