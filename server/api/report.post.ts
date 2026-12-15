import { z } from 'zod'
import { reportSchema } from '../../shared/schemas/report'
import {
  buildGithubIssuePayload,
  extractClientIp,
  reportRateLimiter,
} from '../utils/github'

const GITHUB_REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/
const GENERIC_BOT_ERROR = 'Bildirim doğrulaması başarısız oldu. Lütfen sayfayı yenileyip tekrar dene.'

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

  const ip = extractClientIp(getHeaders(event))
  const rateLimit = reportRateLimiter.check(ip)
  if (!rateLimit.allowed) {
    setResponseHeader(event, 'Retry-After', rateLimit.retryAfterSeconds)
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      message: 'Çok fazla bildirim gönderdin. Lütfen birkaç dakika sonra tekrar dene.',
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
  }
})
