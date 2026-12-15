import { z } from 'zod'
import { reportSchema } from '../../shared/schemas/report'
import {
  buildGithubIssuePayload,
  extractClientIp,
  extractDeviceFingerprint,
  hashReportContent,
  reportAbuseGuard,
  type AbuseRejectReason,
} from '../utils/github'

const GITHUB_REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/
const GENERIC_BOT_ERROR = 'Bildirim doğrulaması başarısız oldu. Lütfen sayfayı yenileyip tekrar dene.'

const ABUSE_REJECT_MESSAGES: Record<AbuseRejectReason, string> = {
  'device-daily': 'Bugünkü anonim bildirim hakkın (3 bildirim) doldu. Kalan katkılarını doğrudan GitHub hesabınla Issue veya PR açarak paylaşabilirsin.',
  'ip-burst': 'Kısa sürede çok fazla bildirim gönderildi. Bir süre bekleyebilir veya doğrudan GitHub üzerinden katkı verebilirsin.',
  'ip-daily': 'Bu ağ için günlük anonim bildirim sınırına ulaşıldı. Katkını doğrudan GitHub hesabınla Issue açarak paylaşabilirsin.',
  'global-burst': 'Anonim bildirim servisi şu an yoğun. Katkını doğrudan GitHub üzerinden paylaşabilirsin.',
  'global-daily': 'Anonim bildirim servisi bugünkü güvenlik sınırına ulaştı. Kalan katkıları doğrudan GitHub üzerinden gönderebilirsin.',
  'duplicate': 'Aynı içerikli bildirim kısa süre önce zaten gönderildi. Ek detayın varsa GitHub üzerinden paylaşabilirsin.',
}

interface GithubIssueResponse {
  number?: unknown
  html_url?: unknown
}

export default defineEventHandler(async (event) => {
  const body = await readBody<unknown>(event).catch(() => null)

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: 'Eksik veya geçersiz bilgi.',
      data: { fieldErrors: {} },
    })
  }

  const rawWebsite = (body as Record<string, unknown>).website
  if (typeof rawWebsite === 'string' && rawWebsite.length > 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: GENERIC_BOT_ERROR,
    })
  }

  const parsed = reportSchema.safeParse(body)
  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error)
    if (flattened.fieldErrors.website) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Bad Request',
        message: GENERIC_BOT_ERROR,
      })
    }

    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: 'Eksik veya geçersiz bilgi.',
      data: {
        fieldErrors: flattened.fieldErrors,
      },
    })
  }

  const headers = getHeaders(event)
  const ip = extractClientIp(headers)
  const deviceKey = extractDeviceFingerprint(headers, parsed.data.deviceFingerprint, ip)
  const contentHash = hashReportContent(parsed.data)
  const rateLimit = reportAbuseGuard.check({ ip, deviceKey, contentHash })
  if (!rateLimit.allowed) {
    setResponseHeader(event, 'Retry-After', rateLimit.retryAfterSeconds)
    const reason: AbuseRejectReason = rateLimit.reason ?? 'ip-burst'
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      message: ABUSE_REJECT_MESSAGES[reason],
      data: {
        reason,
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
    })
  }

  const config = useRuntimeConfig(event)
  const token = typeof config.githubToken === 'string' ? config.githubToken.trim() : ''
  const repo = typeof config.public.githubRepo === 'string' ? config.public.githubRepo.trim() : ''

  if (!token || !repo || !GITHUB_REPO_PATTERN.test(repo)) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Service Unavailable',
      message: 'Bildirim servisi şu an yapılandırılmamış. Lütfen daha sonra tekrar dene veya doğrudan GitHub üzerinden bildir.',
    })
  }

  const payload = buildGithubIssuePayload(parsed.data)

  let response: Response
  try {
    response = await fetch(`https://api.github.com/repos/${repo}/issues`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'GaziRehber/1.0',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    })
  }
  catch (err) {
    const reason = err instanceof Error ? err.name : 'UnknownError'
    console.error(`[api/report] GitHub API request failed: ${reason}`)
    throw createError({
      statusCode: 502,
      statusMessage: 'Bad Gateway',
      message: 'Bildirimin şu an kaydedilemedi. Lütfen biraz sonra tekrar dene.',
    })
  }

  if (!response.ok) {
    console.error(`[api/report] GitHub API error: HTTP ${response.status}`)
    throw createError({
      statusCode: 502,
      statusMessage: 'Bad Gateway',
      message: 'Bildirimin şu an kaydedilemedi. Lütfen biraz sonra tekrar dene.',
    })
  }

  const data = (await response.json().catch(() => null)) as GithubIssueResponse | null
  if (!data || typeof data.number !== 'number' || typeof data.html_url !== 'string') {
    console.error('[api/report] GitHub API returned unexpected payload')
    throw createError({
      statusCode: 502,
      statusMessage: 'Bad Gateway',
      message: 'Bildirimin şu an kaydedilemedi. Lütfen biraz sonra tekrar dene.',
    })
  }

  return {
    ok: true,
    issueNumber: data.number,
    issueUrl: data.html_url,
    remainingDaily: rateLimit.remainingDeviceDaily,
  }
})
