export const CONTENT_CACHE_CONTROL = 'public, max-age=300, stale-while-revalidate=600'

const SAFE_SLUG_SEGMENT_PATTERN = /^[a-z0-9_-]+$/i

export function normalizeRehberSlug(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') {
    return null
  }

  let decoded: string
  try {
    decoded = decodeURIComponent(raw)
  }
  catch {
    return null
  }

  const trimmed = decoded.trim().replace(/^\/+|\/+$/g, '')
  if (!trimmed) {
    return null
  }

  const segments = trimmed.split('/')
  for (const segment of segments) {
    if (!segment || segment === '.' || segment === '..' || !SAFE_SLUG_SEGMENT_PATTERN.test(segment)) {
      return null
    }
  }

  return segments.join('/')
}

export function normalizeClubSlug(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') {
    return null
  }

  let decoded: string
  try {
    decoded = decodeURIComponent(raw)
  }
  catch {
    return null
  }

  const trimmed = decoded.trim().replace(/^\/+|\/+$/g, '')
  if (!trimmed || trimmed.includes('/') || !SAFE_SLUG_SEGMENT_PATTERN.test(trimmed)) {
    return null
  }

  return trimmed
}

export function extractClubSlug(item: { stem?: string, id?: string }): string {
  const raw = item.stem || item.id || ''
  return raw.replace(/^topluluklar\//, '').replace(/\.ya?ml$/i, '').split('/').pop() || raw
}

export function findClubBySlug<T extends { stem?: string, id?: string }>(
  clubs: T[],
  slug: string,
): T | undefined {
  return clubs.find(club => extractClubSlug(club) === slug)
}
