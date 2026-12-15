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
  remaining: number
}

export interface RateLimiter {
  peek(key: string, now?: number): RateLimitResult
  check(key: string, now?: number): RateLimitResult
  reset(): void
}

export type AbuseRejectReason =
  | 'device-daily'
  | 'ip-burst'
  | 'ip-daily'
  | 'global-burst'
  | 'global-daily'
  | 'duplicate'

export interface ReportAbuseGuardInput {
  ip: string
  deviceKey: string
  contentHash: string
  now?: number
}

export interface ReportAbuseGuardResult {
  allowed: boolean
  reason?: AbuseRejectReason
  retryAfterSeconds: number
  remainingDeviceDaily: number
}

export interface ReportAbuseGuardOptions {
  deviceDailyMax?: number
  deviceDailyWindowMs?: number
  ipBurstMax?: number
  ipBurstWindowMs?: number
  ipDailyMax?: number
  ipDailyWindowMs?: number
  globalBurstMax?: number
  globalBurstWindowMs?: number
  globalDailyMax?: number
  globalDailyWindowMs?: number
  duplicateWindowMs?: number
}

export interface ReportAbuseGuard {
  check(input: ReportAbuseGuardInput): ReportAbuseGuardResult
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

  const evaluate = (key: string, now: number, consume: boolean): RateLimitResult => {
    if (maxRequests <= 0) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil(windowMs / 1000)),
        remaining: 0,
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
        remaining: 0,
      }
    }

    if (consume) {
      if (!store.has(key) && store.size >= MAX_RATE_LIMIT_KEYS) {
        pruneStaleKeys(now)
      }

      active.push(now)
      store.set(key, active)
    }

    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, maxRequests - active.length),
    }
  }

  return {
    peek(key: string, now: number = Date.now()): RateLimitResult {
      return evaluate(key, now, false)
    },

    check(key: string, now: number = Date.now()): RateLimitResult {
      return evaluate(key, now, true)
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

const ONE_HOUR_MS = 60 * 60 * 1000
const ONE_DAY_MS = 24 * ONE_HOUR_MS
const GLOBAL_KEY = '__global__'

/**
 * Multi-layer abuse guard protecting the anonymous /api/report endpoint and the
 * maintainer's GitHub account:
 * - Per-device-fingerprint daily quota (default 3 / 24h)
 * - Per-IP burst & daily quota (Eduroam shared NAT friendly: 3 / 15m, 10 / 24h)
 * - Global circuit breaker (6 / 10m, 25 / 24h across all users)
 * - Duplicate content cooldown (same normalized payload blocked for 1h)
 */
export function createReportAbuseGuard(options: ReportAbuseGuardOptions = {}): ReportAbuseGuard {
  const deviceDaily = createRateLimiter({
    windowMs: options.deviceDailyWindowMs ?? ONE_DAY_MS,
    maxRequests: options.deviceDailyMax ?? 3,
  })
  const ipBurst = createRateLimiter({
    windowMs: options.ipBurstWindowMs ?? 15 * 60 * 1000,
    maxRequests: options.ipBurstMax ?? 3,
  })
  const ipDaily = createRateLimiter({
    windowMs: options.ipDailyWindowMs ?? ONE_DAY_MS,
    maxRequests: options.ipDailyMax ?? 10,
  })
  const globalBurst = createRateLimiter({
    windowMs: options.globalBurstWindowMs ?? 10 * 60 * 1000,
    maxRequests: options.globalBurstMax ?? 6,
  })
  const globalDaily = createRateLimiter({
    windowMs: options.globalDailyWindowMs ?? ONE_DAY_MS,
    maxRequests: options.globalDailyMax ?? 25,
  })
  const duplicateContent = createRateLimiter({
    windowMs: options.duplicateWindowMs ?? ONE_HOUR_MS,
    maxRequests: 1,
  })

  return {
    check({ ip, deviceKey, contentHash, now = Date.now() }: ReportAbuseGuardInput): ReportAbuseGuardResult {
      const checks: Array<{ reason: AbuseRejectReason, result: RateLimitResult }> = [
        { reason: 'duplicate', result: duplicateContent.peek(contentHash, now) },
        { reason: 'device-daily', result: deviceDaily.peek(deviceKey, now) },
        { reason: 'ip-burst', result: ipBurst.peek(ip, now) },
        { reason: 'ip-daily', result: ipDaily.peek(ip, now) },
        { reason: 'global-burst', result: globalBurst.peek(GLOBAL_KEY, now) },
        { reason: 'global-daily', result: globalDaily.peek(GLOBAL_KEY, now) },
      ]

      for (const entry of checks) {
        if (!entry.result.allowed) {
          return {
            allowed: false,
            reason: entry.reason,
            retryAfterSeconds: entry.result.retryAfterSeconds,
            remainingDeviceDaily: deviceDaily.peek(deviceKey, now).remaining,
          }
        }
      }

      const deviceResult = deviceDaily.check(deviceKey, now)
      ipBurst.check(ip, now)
      ipDaily.check(ip, now)
      globalBurst.check(GLOBAL_KEY, now)
      globalDaily.check(GLOBAL_KEY, now)
      duplicateContent.check(contentHash, now)

      return {
        allowed: true,
        retryAfterSeconds: 0,
        remainingDeviceDaily: deviceResult.remaining,
      }
    },

    reset() {
      deviceDaily.reset()
      ipBurst.reset()
      ipDaily.reset()
      globalBurst.reset()
      globalDaily.reset()
      duplicateContent.reset()
    },
  }
}

export const reportAbuseGuard = createReportAbuseGuard()

/**
 * Pure TypeScript 128-bit deterministic hex hash (zero Node-only type deps).
 */
function stableHashHex(input: string): string {
  let h1 = 0x811C9DC5
  let h2 = 0x9E3779B9
  let h3 = 0x85EBCA6B
  let h4 = 0xC2B2AE35

  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 0x01000193)
    h2 = Math.imul(h2 ^ (c + (i & 0xFF)), 0x85EBCA6B)
    h3 = Math.imul(h3 ^ (c ^ (i >>> 3)), 0xC2B2AE35)
    h4 = Math.imul(h4 ^ ((c << 5) - c + i), 0x27D4EB2F)
  }

  h1 = Math.imul(h1 ^ (h2 >>> 15), 0x85EBCA6B)
  h2 = Math.imul(h2 ^ (h3 >>> 13), 0xC2B2AE35)
  h3 = Math.imul(h3 ^ (h4 >>> 16), 0x27D4EB2F)
  h4 = Math.imul(h4 ^ (h1 >>> 14), 0x165667B1)

  return [h1, h2, h3, h4]
    .map(n => (n >>> 0).toString(16).padStart(8, '0'))
    .join('')
}

/**
 * Normalizes the client-supplied fingerprint or derives a server-side fallback
 * hash from IP + browser headers when called directly without JS.
 */
export function extractDeviceFingerprint(
  headers: HeaderInput,
  clientFingerprint: string | undefined,
  clientIp: string,
): string {
  const cleaned = clientFingerprint?.trim().toLowerCase()
  if (cleaned && /^[a-f0-9]{16,128}$/.test(cleaned)) {
    return `fp:${cleaned}`
  }

  const ua = readHeaderValue(headers, 'user-agent') ?? ''
  const lang = readHeaderValue(headers, 'accept-language') ?? ''
  const secUa = readHeaderValue(headers, 'sec-ch-ua') ?? ''
  const fallbackDigest = stableHashHex(`${clientIp}|${ua}|${lang}|${secUa}`)

  return `srv:${fallbackDigest}`
}

/**
 * Produces a deterministic hash of normalized report content for duplicate
 * submission cooldown checks.
 */
export function hashReportContent(input: Pick<ReportInput, 'type' | 'topic' | 'description'>): string {
  const normalized = [
    input.type,
    input.topic.trim().toLowerCase().replace(/\s+/g, ' '),
    input.description.trim().toLowerCase().replace(/\s+/g, ' '),
  ].join('\n')

  return stableHashHex(normalized)
}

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
  const path = normalizePath(guide.path).replace(/\/+$/, '')
  const url = `${baseUrl}${path}.md`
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
    '## Yapay Zeka Ajanları İçin Markdown ve Düz Metin Erişimi',
    '',
    'Bu sitedeki tüm rehber ve dizin sayfalarına iki yolla doğrudan temiz Markdown / düz metin olarak erişebilirsiniz:',
    '',
    `- Doğrudan \`.md\` bağlantısı (özel başlık gerekmez): \`${baseUrl}/rehber/obs-bys-rehberi.md\`, \`${baseUrl}/topluluklar.md\`, \`${baseUrl}/baglantilar.md\`, \`${baseUrl}/uygulamalar.md\``,
    `- İçerik müzakeresi (\`Accept: text/markdown\` veya \`Accept: text/plain\`, \`Vary: Accept\`): \`curl -H "Accept: text/markdown" ${baseUrl}/rehber/obs-bys-rehberi\``,
    `- Tek dosyada tüm site dökümü: [Tam İçerik Dökümü (llms-full.txt)](${baseUrl}/llms-full.txt)`,
    '- Desteklenen yollar: `/`, `/rehber`, `/rehber/<slug>`, `/topluluklar`, `/topluluklar/<slug>`, `/baglantilar`, `/uygulamalar`, `/katki` (her biri `.md` son eki veya `Accept: text/markdown` / `Accept: text/plain` ile `Content-Type: text/markdown; charset=utf-8` veya `Content-Type: text/plain; charset=utf-8` döner)',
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
    `- [Tam İçerik Dökümü (llms-full.txt)](${baseUrl}/llms-full.txt): Tüm rehberler, topluluklar, bağlantılar ve uygulamaların tek dosyada tam Markdown sürümü`,
    `- [Rehberler](${baseUrl}/rehber.md): Kategori bazlı tüm öğrenci rehberleri`,
    `- [Öğrenci Toplulukları](${baseUrl}/topluluklar.md): Aktif öğrenci kulüpleri ve topluluk dizini${clubsNote}`,
    `- [Resmi Bağlantılar](${baseUrl}/baglantilar.md): OBS, BYS, yemekhane ve merkezi üniversite portalları${linksNote}`,
    `- [Uygulamalar ve Araçlar](${baseUrl}/uygulamalar.md): Öğrenci yapımı açık kaynak araçlar, resmi uygulamalar ve proje fikirleri${appsNote}`,
    `- [Katkı ve Hata Bildirimi](${baseUrl}/katki.md): Bilgi güncellemesi, hata veya yeni uygulama önerisi gönderme formu`,
    '',
  )

  return lines.join('\n')
}
