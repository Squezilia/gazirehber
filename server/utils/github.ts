import {
  REHBER_CATEGORIES,
  REPORT_TYPE_META,
  type RehberCategory,
} from '../../shared/constants/categories'
import type { ReportInput } from '../../shared/schemas/report'

export interface GithubIssuePayload {
  title: string
  body: string
  labels: string[]
}

export interface RateLimiterOptions {
  windowMs: number
  maxRequests: number
}

export interface RateLimitResult {
  allowed: boolean
  retryAfterSeconds: number
}

export interface RateLimiter {
  check(key: string, now?: number): RateLimitResult
  reset(): void
}

export type HeaderInput =
  | Headers
  | Record<string, string | string[] | undefined>
  | undefined

export interface LlmsGuideEntry {
  path: string
  title: string
  description: string
  category: string
  officialUrl?: string
}

export interface LlmsTxtParams {
  siteUrl: string
  guides: LlmsGuideEntry[]
  counts?: {
    clubs: number
    links: number
    apps: number
  }
}

const DEFAULT_SITE_URL = 'https://gazirehber.wiki'
const REHBER_CATEGORY_ORDER: readonly RehberCategory[] = [
  'yeni-baslayanlar',
  'burokrasi',
  'kampus',
  'akademik',
]
const MAX_RATE_LIMIT_KEYS = 5000

/**
 * Formats a validated community report into a GitHub Issue payload.
 */
export function buildGithubIssuePayload(
  input: ReportInput,
  now: Date = new Date(),
): GithubIssuePayload {
  const meta = REPORT_TYPE_META[input.type]
  const topic = input.topic.replace(/\r?\n+/g, ' ').trim()
  const description = input.description.trim()
  const contact = input.contact?.trim()
  const timestamp = now.toISOString()

  const bodyLines = [
    '### Bildirim Bilgileri',
    '',
    `- **Bildirim Türü:** ${meta.label}`,
    `- **Konu / Sayfa:** ${topic}`,
    `- **İletişim:** ${contact || 'Belirtilmedi'}`,
    `- **Tarih (UTC):** ${timestamp}`,
    '',
    '### Açıklama',
    '',
    description,
    '',
    '---',
    '_Bu bildirim Gazi Rehber (/katki) üzerinden otomatik oluşturulmuştur._',
  ]

  return {
    title: `[${meta.label}] ${topic}`,
    body: bodyLines.join('\n'),
    labels: ['topluluk-bildirimi', meta.issueLabel],
  }
}

/**
 * Creates an in-memory sliding-window rate limiter keyed by client identifier.
 */
export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const { windowMs, maxRequests } = options
  const store = new Map<string, number[]>()

  const pruneStaleKeys = (now: number) => {
    for (const [entryKey, timestamps] of store.entries()) {
      const fresh = timestamps.filter(ts => now - ts < windowMs)
      if (fresh.length === 0) {
        store.delete(entryKey)
      }
      else {
        store.set(entryKey, fresh)
      }
    }
  }

  return {
    check(key: string, now: number = Date.now()): RateLimitResult {
      if (maxRequests <= 0) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil(windowMs / 1000)),
        }
      }

      const existing = store.get(key) ?? []
      const active = existing.filter(ts => now - ts < windowMs)

      if (active.length >= maxRequests) {
        store.set(key, active)
        const oldest = Math.min(...active)
        const remainingMs = Math.max(1, windowMs - (now - oldest))
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil(remainingMs / 1000),
        }
      }

      if (!store.has(key) && store.size >= MAX_RATE_LIMIT_KEYS) {
        pruneStaleKeys(now)
      }

      active.push(now)
      store.set(key, active)

      return {
        allowed: true,
        retryAfterSeconds: 0,
      }
    },

    reset() {
      store.clear()
    },
  }
}

export const reportRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 5,
})

function readHeaderValue(headers: HeaderInput, targetName: string): string | undefined {
  if (!headers) {
    return undefined
  }

  if (headers instanceof Headers) {
    const value = headers.get(targetName)?.trim()
    return value || undefined
  }

  const normalizedTarget = targetName.toLowerCase()
  for (const [key, rawValue] of Object.entries(headers)) {
    if (key.toLowerCase() !== normalizedTarget) {
      continue
    }

    const first = Array.isArray(rawValue) ? rawValue[0] : rawValue
    const trimmed = first?.trim()
    if (trimmed) {
      return trimmed
    }
  }

  return undefined
}

/**
 * Extracts the best-effort client IP from Cloudflare or proxy headers.
 */
export function extractClientIp(headers: HeaderInput): string {
  const cfIp = readHeaderValue(headers, 'cf-connecting-ip')
  if (cfIp) {
    return cfIp
  }

  const forwardedFor = readHeaderValue(headers, 'x-forwarded-for')
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim()
    if (firstIp) {
      return firstIp
    }
  }

  return 'unknown'
}

function normalizeBaseUrl(siteUrl: string): string {
  const trimmed = siteUrl.trim()
  const base = trimmed || DEFAULT_SITE_URL
  return base.replace(/\/+$/, '')
}

function normalizePath(path: string): string {
  const trimmed = path.trim()
  if (!trimmed) {
    return '/'
  }
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

function formatGuideLine(baseUrl: string, guide: LlmsGuideEntry): string {
  const title = guide.title.replace(/\r?\n+/g, ' ').trim()
  const description = guide.description.replace(/\r?\n+/g, ' ').trim()
  const url = `${baseUrl}${normalizePath(guide.path)}`
  const officialSuffix = guide.officialUrl?.trim()
    ? ` (Resmi Kaynak: ${guide.officialUrl.trim()})`
    : ''

  return `- [${title}](${url}): ${description}${officialSuffix}`
}

/**
 * Renders the dynamic /llms.txt index grouped by guide category.
 */
export function formatLlmsTxt(params: LlmsTxtParams): string {
  const baseUrl = normalizeBaseUrl(params.siteUrl)
  const guides = params.guides ?? []
  const counts = params.counts

  const lines: string[] = [
    '# Gazi Rehber',
    '',
    '> Gazi Üniversitesi öğrencileri için akademik bürokrasi, kampüs yaşamı, öğrenci toplulukları, merkezi üniversite bağlantıları ve açık kaynaklı öğrenci araçları rehberi.',
    '',
    '## Yapay Zeka Ajanları İçin Düz Metin Erişimi (`Accept: text/plain`)',
    '',
    'Bu sitedeki rehber ve dizin sayfalarına `Accept: text/plain` HTTP başlığı ile GET isteği gönderdiğinizde, sunucu HTML yerine doğrudan `Content-Type: text/plain; charset=utf-8` formatında temiz düz metin / Markdown döner.',
    '',
    `- Örnek: \`curl -H "Accept: text/plain" ${baseUrl}/rehber/obs-bys-rehberi\``,
    '- Desteklenen yollar: `/`, `/rehber`, `/rehber/<slug>`, `/topluluklar`, `/topluluklar/<slug>`, `/baglantilar`, `/uygulamalar`, `/katki`',
    '',
    '## Rehberler',
    '',
  ]

  if (guides.length === 0) {
    lines.push('Henüz yayınlanmış rehber yazısı bulunmuyor.', '')
  }
  else {
    const grouped = new Map<string, LlmsGuideEntry[]>()

    for (const guide of guides) {
      const list = grouped.get(guide.category) ?? []
      list.push(guide)
      grouped.set(guide.category, list)
    }

    for (const category of REHBER_CATEGORY_ORDER) {
      const items = grouped.get(category)
      if (!items || items.length === 0) {
        continue
      }

      const meta = REHBER_CATEGORIES[category]
      lines.push(`### ${meta.label}`, '')
      const sorted = [...items].sort((a, b) => a.title.localeCompare(b.title, 'tr'))
      for (const guide of sorted) {
        lines.push(formatGuideLine(baseUrl, guide))
      }
      lines.push('')
      grouped.delete(category)
    }

    for (const [extraCategory, items] of grouped.entries()) {
      if (items.length === 0) {
        continue
      }
      lines.push(`### ${extraCategory}`, '')
      const sorted = [...items].sort((a, b) => a.title.localeCompare(b.title, 'tr'))
      for (const guide of sorted) {
        lines.push(formatGuideLine(baseUrl, guide))
      }
      lines.push('')
    }
  }

  const clubsNote = counts ? ` (${counts.clubs} topluluk)` : ''
  const linksNote = counts ? ` (${counts.links} bağlantı)` : ''
  const appsNote = counts ? ` (${counts.apps} uygulama ve fikir)` : ''

  lines.push(
    '## Dizin ve Bölümler',
    '',
    `- [Rehberler](${baseUrl}/rehber): Kategori bazlı tüm öğrenci rehberleri`,
    `- [Öğrenci Toplulukları](${baseUrl}/topluluklar): Aktif öğrenci kulüpleri ve topluluk dizini${clubsNote}`,
    `- [Resmi Bağlantılar](${baseUrl}/baglantilar): OBS, BYS, yemekhane ve merkezi üniversite portalları${linksNote}`,
    `- [Uygulamalar ve Araçlar](${baseUrl}/uygulamalar): Öğrenci yapımı açık kaynak araçlar, resmi uygulamalar ve proje fikirleri${appsNote}`,
    `- [Katkı ve Hata Bildirimi](${baseUrl}/katki): Bilgi güncellemesi, hata veya yeni uygulama önerisi gönderme formu`,
    '',
  )

  return lines.join('\n')
}
