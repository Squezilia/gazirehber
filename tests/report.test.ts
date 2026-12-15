import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'bun:test'
import { z } from 'zod'
import { reportSchema, type ReportInput } from '../shared/schemas/report'
import {
  buildGithubIssuePayload,
  createRateLimiter,
  extractClientIp,
  reportRateLimiter,
} from '../server/utils/github'

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u

interface MockH3Error extends Error {
  statusCode: number
  statusMessage: string
  data?: unknown
}

function makeH3Error(opts: {
  statusCode: number
  statusMessage?: string
  message?: string
  data?: unknown
}): MockH3Error {
  const err = new Error(opts.message ?? opts.statusMessage ?? '') as MockH3Error
  err.statusCode = opts.statusCode
  err.statusMessage = opts.statusMessage ?? ''
  err.data = opts.data
  return err
}

describe('reportSchema validation', () => {
  it('accepts a valid report payload with optional contact', () => {
    const result = reportSchema.safeParse({
      type: 'error-report',
      topic: 'Mazeret sinavi basvuru suresi',
      description: 'Mazeret sinavi dilekcesi 5 is gunu icinde verilmeli.',
      contact: '@ogrenci',
      website: '',
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.type).toBe('error-report')
      expect(result.data.topic).toBe('Mazeret sinavi basvuru suresi')
      expect(result.data.contact).toBe('@ogrenci')
    }
  })

  it('accepts all four report types without contact', () => {
    const types = [
      'error-report',
      'info-suggestion',
      'broken-link',
      'app-suggestion',
    ] as const

    for (const type of types) {
      const result = reportSchema.safeParse({
        type,
        topic: 'OBS Giris Sayfasi',
        description: 'Bu kayit en az on bes karakter uzunlugunda bir aciklamadir.',
      })
      expect(result.success).toBe(true)
    }
  })

  it('rejects filled honeypot field with Turkish error message', () => {
    const result = reportSchema.safeParse({
      type: 'broken-link',
      topic: 'BYS linki',
      description: 'BYS linki acilmiyor ve sayfa bulunamiyor hatasi veriyor.',
      website: 'https://spam.example',
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      const flattened = z.flattenError(result.error)
      expect(flattened.fieldErrors.website?.[0]).toContain('Bildirim doğrulaması başarısız oldu')
    }
  })

  it('returns student-friendly Turkish messages for invalid fields', () => {
    const result = reportSchema.safeParse({
      type: 'invalid-type',
      topic: 'A',
      description: 'Cok kisa',
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      const flattened = z.flattenError(result.error)
      expect(flattened.fieldErrors.type?.[0]).toBe('Lütfen geçerli bir bildirim türü seçin.')
      expect(flattened.fieldErrors.topic?.[0]).toBe('Konu veya sayfa adı en az 2 karakter olmalıdır.')
      expect(flattened.fieldErrors.description?.[0]).toBe('Açıklama en az 15 karakter olmalıdır.')
    }
  })
})

describe('buildGithubIssuePayload', () => {
  it('formats title, labels, and structured Turkish Markdown body without emojis', () => {
    const input: ReportInput = {
      type: 'broken-link',
      topic: 'Yemekhane Menüsü\nLinki',
      description: 'Yemekhane listesi sayfasi 404 veriyor, guncellenmesi gerekiyor.',
      contact: 'ogrenci@gazi.edu.tr',
    }
    const fixedDate = new Date('2026-09-15T10:30:00.000Z')
    const payload = buildGithubIssuePayload(input, fixedDate)

    expect(payload.title).toBe('[Kırık Link Bildir] Yemekhane Menüsü Linki')
    expect(payload.labels).toEqual(['topluluk-bildirimi', 'kirik-link'])
    expect(payload.body).toContain('**Bildirim Türü:** Kırık Link Bildir')
    expect(payload.body).toContain('**Konu / Sayfa:** Yemekhane Menüsü Linki')
    expect(payload.body).toContain('**İletişim:** ogrenci@gazi.edu.tr')
    expect(payload.body).toContain('**Tarih (UTC):** 2026-09-15T10:30:00.000Z')
    expect(payload.body).toContain(input.description)
    expect(EMOJI_PATTERN.test(payload.title)).toBe(false)
    expect(EMOJI_PATTERN.test(payload.body)).toBe(false)
  })

  it('uses Belirtilmedi when contact is omitted or empty', () => {
    const payload = buildGithubIssuePayload({
      type: 'app-suggestion',
      topic: 'Gazi Ders Programi Olusturucu',
      description: 'Ogrenciler icin ders cakismasi kontrol eden acik kaynak arac onerisi.',
      contact: '',
    })

    expect(payload.labels).toEqual(['topluluk-bildirimi', 'uygulama-onerisi'])
    expect(payload.body).toContain('**İletişim:** Belirtilmedi')
  })
})

describe('createRateLimiter', () => {
  it('enforces maxRequests within sliding window and recovers after expiry', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 3 })

    expect(limiter.check('1.2.3.4', 1_000)).toEqual({ allowed: true, retryAfterSeconds: 0 })
    expect(limiter.check('1.2.3.4', 10_000)).toEqual({ allowed: true, retryAfterSeconds: 0 })
    expect(limiter.check('1.2.3.4', 20_000)).toEqual({ allowed: true, retryAfterSeconds: 0 })

    const blocked = limiter.check('1.2.3.4', 30_000)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBe(31)

    // Other IP remains unaffected
    expect(limiter.check('5.6.7.8', 30_000)).toEqual({ allowed: true, retryAfterSeconds: 0 })

    // Oldest timestamp (1_000) expires at 61_000
    expect(limiter.check('1.2.3.4', 61_000)).toEqual({ allowed: true, retryAfterSeconds: 0 })

    limiter.reset()
    expect(limiter.check('1.2.3.4', 61_000)).toEqual({ allowed: true, retryAfterSeconds: 0 })
  })
})

describe('extractClientIp', () => {
  it('prefers cf-connecting-ip over x-forwarded-for', () => {
    const ip = extractClientIp({
      'cf-connecting-ip': '203.0.113.10',
      'x-forwarded-for': '198.51.100.1, 198.51.100.2',
    })
    expect(ip).toBe('203.0.113.10')
  })

  it('extracts first IP from x-forwarded-for and handles Headers instances', () => {
    const headers = new Headers({
      'X-Forwarded-For': '198.51.100.42, 10.0.0.1',
    })
    expect(extractClientIp(headers)).toBe('198.51.100.42')
  })

  it('falls back to unknown when IP headers are missing or blank', () => {
    expect(extractClientIp({ 'cf-connecting-ip': '   ' })).toBe('unknown')
    expect(extractClientIp(undefined)).toBe('unknown')
  })
})

describe('POST /api/report handler', () => {
  const globalBackup = new Map<string, PropertyDescriptor | undefined>()
  const nitroGlobals = [
    'defineEventHandler',
    'readBody',
    'createError',
    'getHeaders',
    'setResponseHeader',
    'useRuntimeConfig',
  ] as const

  let mockBody: unknown = null
  let mockHeaders: Record<string, string> = {}
  let mockResponseHeaders: Record<string, string> = {}
  let mockConfig = {
    githubToken: 'ghp_test_secret_token',
    public: { githubRepo: 'Squezilia/gazirehber' },
  }
  let originalFetch: typeof globalThis.fetch
  let handler: (event: unknown) => Promise<unknown>

  beforeAll(async () => {
    originalFetch = globalThis.fetch
    for (const key of nitroGlobals) {
      globalBackup.set(key, Object.getOwnPropertyDescriptor(globalThis, key))
    }

    Object.assign(globalThis, {
      defineEventHandler: (fn: (event: unknown) => Promise<unknown>) => fn,
      readBody: async () => mockBody,
      createError: makeH3Error,
      getHeaders: () => mockHeaders,
      setResponseHeader: (_event: unknown, name: string, value: string | number) => {
        mockResponseHeaders[name] = String(value)
      },
      useRuntimeConfig: () => mockConfig,
    })

    const mod = await import('../server/api/report.post')
    handler = mod.default as (event: unknown) => Promise<unknown>
  })

  beforeEach(() => {
    reportRateLimiter.reset()
    mockHeaders = { 'cf-connecting-ip': '198.51.100.9' }
    mockResponseHeaders = {}
    mockConfig = {
      githubToken: 'ghp_test_secret_token',
      public: { githubRepo: 'Squezilia/gazirehber' },
    }
    mockBody = {
      type: 'error-report',
      topic: 'OBS Sifre Sifirlama',
      description: 'Sifre sifirlama ekrani guncellenmis, yeni adimlar eklenmeli.',
      contact: '',
    }
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  afterAll(() => {
    globalThis.fetch = originalFetch
    reportRateLimiter.reset()
    for (const key of nitroGlobals) {
      const desc = globalBackup.get(key)
      if (desc) {
        Object.defineProperty(globalThis, key, desc)
      }
      else {
        Reflect.deleteProperty(globalThis, key)
      }
    }
  })

  it('rejects honeypot submission with generic 400 and no field hint', async () => {
    mockBody = {
      type: 'error-report',
      topic: 'Test Konu',
      description: 'Yeterince uzun bir aciklama metni giriyoruz.',
      website: 'https://bot.example',
    }

    await expect(handler({})).rejects.toMatchObject({
      statusCode: 400,
      data: undefined,
    })
  })

  it('rejects invalid input with 400 and Turkish fieldErrors', async () => {
    mockBody = {
      type: 'error-report',
      topic: 'A',
      description: 'Kisa',
    }

    await expect(handler({})).rejects.toMatchObject({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: 'Eksik veya geçersiz bilgi.',
      data: {
        fieldErrors: {
          topic: ['Konu veya sayfa adı en az 2 karakter olmalıdır.'],
          description: ['Açıklama en az 15 karakter olmalıdır.'],
        },
      },
    })
  })

  it('returns 503 when GitHub runtime config is missing', async () => {
    mockConfig = { githubToken: '', public: { githubRepo: '' } }

    await expect(handler({})).rejects.toMatchObject({
      statusCode: 503,
    })
  })

  it('creates GitHub issue and returns issueNumber and issueUrl on success', async () => {
    let capturedUrl = ''
    let capturedHeaders: Record<string, string> = {}
    let capturedBody = ''

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedUrl = String(input)
      capturedHeaders = (init?.headers ?? {}) as Record<string, string>
      capturedBody = String(init?.body ?? '')
      return new Response(
        JSON.stringify({
          number: 42,
          html_url: 'https://github.com/Squezilia/gazirehber/issues/42',
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      )
    }) as typeof fetch

    const result = await handler({})
    expect(result).toEqual({
      ok: true,
      issueNumber: 42,
      issueUrl: 'https://github.com/Squezilia/gazirehber/issues/42',
    })
    expect(capturedUrl).toBe('https://api.github.com/repos/Squezilia/gazirehber/issues')
    expect(capturedHeaders.Authorization).toBe('Bearer ghp_test_secret_token')
    expect(capturedHeaders['X-GitHub-Api-Version']).toBe('2022-11-28')
    expect(capturedHeaders['User-Agent']).toBe('GaziRehber/1.0')
    expect(JSON.parse(capturedBody).labels).toEqual(['topluluk-bildirimi', 'hata-bildirimi'])
  })

  it('returns 502 without leaking token when GitHub API fails', async () => {
    const origError = console.error
    const logged: string[] = []
    console.error = (...args: unknown[]) => {
      logged.push(args.map(String).join(' '))
    }

    globalThis.fetch = (async () => {
      return new Response('Unauthorized', { status: 401 })
    }) as typeof fetch

    try {
      await expect(handler({})).rejects.toMatchObject({
        statusCode: 502,
      })
      expect(logged.join('\n')).not.toContain('ghp_test_secret_token')
    }
    finally {
      console.error = origError
    }
  })

  it('enforces rate limit with 429 and Retry-After header', async () => {
    globalThis.fetch = (async () => {
      return new Response(
        JSON.stringify({ number: 1, html_url: 'https://github.com/Squezilia/gazirehber/issues/1' }),
        { status: 201 },
      )
    }) as typeof fetch

    for (let i = 0; i < 5; i++) {
      await handler({})
    }

    await expect(handler({})).rejects.toMatchObject({
      statusCode: 429,
    })
    expect(Number(mockResponseHeaders['Retry-After'])).toBeGreaterThan(0)
  })
})
