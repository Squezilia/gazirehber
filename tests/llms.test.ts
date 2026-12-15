import { afterAll, beforeAll, beforeEach, describe, expect, it, mock } from 'bun:test'
import { formatLlmsTxt, type LlmsGuideEntry } from '../server/utils/github'

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u

describe('formatLlmsTxt', () => {
  it('groups guides by category, normalizes trailing slashes, and emits directory links without emojis', () => {
    const guides: LlmsGuideEntry[] = [
      {
        path: '/rehber/mazeret-sinavi',
        title: 'Mazeret Sınavı Başvurusu',
        description: 'Sağlık raporu ile mazeret sınavına başvuru adımları.',
        category: 'burokrasi',
        officialUrl: 'https://gazi.edu.tr/mazeret',
      },
      {
        path: 'rehber/obs-bys-rehberi',
        title: 'OBS ve BYS Kullanım Rehberi',
        description: 'Ders kaydı ve not görüntüleme ekranları.',
        category: 'yeni-baslayanlar',
      },
      {
        path: '/rehber/kampus-ulasim',
        title: 'Kampüs Ulaşım Rehberi',
        description: 'Maltepe ve Gölbaşı yerleşkelerine EGO ve metro hatları.',
        category: 'kampus',
      },
      {
        path: '/rehber/staj-surecleri',
        title: 'Zorunlu Staj Süreçleri',
        description: 'Staj sigortası ve evrak teslim takvimi.',
        category: 'akademik',
      },
    ]

    const output = formatLlmsTxt({
      siteUrl: 'https://gazirehber.wiki///',
      guides,
      counts: {
        clubs: 12,
        links: 8,
        apps: 4,
      },
    })

    expect(output).toContain('# Gazi Rehber')
    expect(output).toContain('Accept: text/markdown')
    expect(output).toContain('Accept: text/plain')
    expect(output).toContain('Vary: Accept')
    expect(output).toContain('Content-Type: text/markdown; charset=utf-8')
    expect(output).toContain('Content-Type: text/plain; charset=utf-8')
    expect(output).toContain('https://gazirehber.wiki/llms-full.txt')
    expect(output.indexOf('Accept: text/markdown')).toBeLessThan(output.indexOf('## Rehberler'))
    expect(output).toContain('## Rehberler')
    expect(output).toContain('### Yeni Başlayanlar')
    expect(output).toContain('### Bürokrasi')
    expect(output).toContain('### Kampüs')
    expect(output).toContain('### Akademik')

    // Category ordering matches REHBER_CATEGORY_ORDER
    expect(output.indexOf('### Yeni Başlayanlar')).toBeLessThan(output.indexOf('### Bürokrasi'))
    expect(output.indexOf('### Bürokrasi')).toBeLessThan(output.indexOf('### Kampüs'))
    expect(output.indexOf('### Kampüs')).toBeLessThan(output.indexOf('### Akademik'))

    // Full .md URLs without double slashes
    expect(output).toContain(
      '- [OBS ve BYS Kullanım Rehberi](https://gazirehber.wiki/rehber/obs-bys-rehberi.md): Ders kaydı ve not görüntüleme ekranları.',
    )
    expect(output).toContain(
      '- [Mazeret Sınavı Başvurusu](https://gazirehber.wiki/rehber/mazeret-sinavi.md): Sağlık raporu ile mazeret sınavına başvuru adımları. (Resmi Kaynak: https://gazi.edu.tr/mazeret)',
    )
    expect(output).not.toContain('https://gazirehber.wiki//')

    // Directory links (.md + llms-full.txt)
    expect(output).toContain('## Dizin ve Bölümler')
    expect(output).toContain('[Tam İçerik Dökümü (llms-full.txt)](https://gazirehber.wiki/llms-full.txt)')
    expect(output).toContain('[Rehberler](https://gazirehber.wiki/rehber.md)')
    expect(output).toContain('[Öğrenci Toplulukları](https://gazirehber.wiki/topluluklar.md)')
    expect(output).toContain('(12 topluluk)')
    expect(output).toContain('[Resmi Bağlantılar](https://gazirehber.wiki/baglantilar.md)')
    expect(output).toContain('(8 bağlantı)')
    expect(output).toContain('[Uygulamalar ve Araçlar](https://gazirehber.wiki/uygulamalar.md)')
    expect(output).toContain('(4 uygulama ve fikir)')
    expect(output).toContain('[Katkı ve Hata Bildirimi](https://gazirehber.wiki/katki.md)')

    expect(EMOJI_PATTERN.test(output)).toBe(false)
  })

  it('handles zero guides gracefully while preserving directory links and default siteUrl', () => {
    const output = formatLlmsTxt({
      siteUrl: '',
      guides: [],
    })

    expect(output).toContain('# Gazi Rehber')
    expect(output).toContain('Henüz yayınlanmış rehber yazısı bulunmuyor.')
    expect(output).not.toContain('### Yeni Başlayanlar')
    expect(output).toContain('[Rehberler](https://gazirehber.wiki/rehber.md)')
    expect(output).toContain('[Katkı ve Hata Bildirimi](https://gazirehber.wiki/katki.md)')
    expect(EMOJI_PATTERN.test(output)).toBe(false)
  })
})

describe('GET /llms.txt route handler', () => {
  const globalBackup = new Map<string, PropertyDescriptor | undefined>()
  const nitroGlobals = [
    'defineEventHandler',
    'queryCollection',
    'useRuntimeConfig',
    'setResponseHeader',
  ] as const

  let mockGuides: LlmsGuideEntry[] = []
  let mockCounts = { topluluklar: 0, baglantilar: 0, uygulamalar: 0 }
  let mockSiteUrl = ''
  let capturedHeaders: Record<string, string> = {}
  let queriedCollections: Array<{ name: string, event: unknown }> = []
  let handler: (event: unknown) => Promise<string>

  beforeAll(async () => {
    for (const key of nitroGlobals) {
      globalBackup.set(key, Object.getOwnPropertyDescriptor(globalThis, key))
    }

    const mockQueryCollection = (event: unknown, name: string) => {
      queriedCollections.push({ name, event })
      return {
        select: () => ({
          all: async () => (name === 'rehber' ? mockGuides : []),
        }),
        all: async () => (name === 'rehber' ? mockGuides : []),
        count: async () => {
          if (name === 'topluluklar') return mockCounts.topluluklar
          if (name === 'baglantilar') return mockCounts.baglantilar
          if (name === 'uygulamalar') return mockCounts.uygulamalar
          return 0
        },
      }
    }

    mock.module('@nuxt/content/server', () => ({
      queryCollection: mockQueryCollection,
    }))

    Object.assign(globalThis, {
      defineEventHandler: (fn: (event: unknown) => Promise<string>) => fn,
      useRuntimeConfig: () => ({ public: { siteUrl: mockSiteUrl } }),
      setResponseHeader: (_event: unknown, name: string, value: string) => {
        capturedHeaders[name] = value
      },
      queryCollection: mockQueryCollection,
    })

    const mod = await import('../server/routes/llms.txt')
    handler = mod.default as (event: unknown) => Promise<string>
  })

  beforeEach(() => {
    mockGuides = []
    mockCounts = { topluluklar: 3, baglantilar: 5, uygulamalar: 2 }
    mockSiteUrl = 'https://gazirehber.wiki/'
    capturedHeaders = {}
    queriedCollections = []
  })

  afterAll(() => {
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

  it('sets text/plain UTF-8 and Cache-Control headers and queries collections with event', async () => {
    const fakeEvent = { id: 'mock-event' }
    mockGuides = [
      {
        path: '/rehber/dilekce-surecleri',
        title: 'Dilekçe Süreçleri',
        description: 'Fakülte öğrenci işlerine dilekçe teslimi.',
        category: 'burokrasi',
      },
    ]

    const result = await handler(fakeEvent)

    expect(capturedHeaders['Content-Type']).toBe('text/plain; charset=utf-8')
    expect(capturedHeaders['Cache-Control']).toBe('public, max-age=300')
    expect(queriedCollections.map(q => q.name)).toEqual([
      'rehber',
      'topluluklar',
      'baglantilar',
      'uygulamalar',
    ])
    for (const call of queriedCollections) {
      expect(call.event).toBe(fakeEvent)
    }

    expect(result).toContain('- [Dilekçe Süreçleri](https://gazirehber.wiki/rehber/dilekce-surecleri.md)')
    expect(result).toContain('(3 topluluk)')
    expect(result).toContain('(5 bağlantı)')
    expect(result).toContain('(2 uygulama ve fikir)')
  })

  it('falls back to default siteUrl when runtimeConfig.public.siteUrl is empty', async () => {
    mockSiteUrl = ''
    const result = await handler({})

    expect(result).toContain('Henüz yayınlanmış rehber yazısı bulunmuyor.')
    expect(result).toContain('https://gazirehber.wiki/rehber.md')
  })
})

describe('GET /llms-full.txt route handler', () => {
  const globalBackup = new Map<string, PropertyDescriptor | undefined>()
  const nitroGlobals = [
    'defineEventHandler',
    'useRuntimeConfig',
    'setResponseHeader',
  ] as const

  let capturedHeaders: Record<string, string> = {}
  let fullHandler: (event: unknown) => Promise<string>

  beforeAll(async () => {
    for (const key of nitroGlobals) {
      globalBackup.set(key, Object.getOwnPropertyDescriptor(globalThis, key))
    }

    mock.module('@nuxt/content/server', () => ({
      queryCollection: (_event: unknown, name: string) => ({
        all: async () => {
          if (name === 'rehber') {
            return [{
              path: '/rehber/obs-bys-rehberi',
              title: 'OBS ve BYS Rehberi',
              description: 'İlk giriş adımları.',
              category: 'yeni-baslayanlar',
              officialUrl: 'https://obs.gazi.edu.tr',
              updatedAt: '2026-12-15',
              body: { type: 'minimark', value: [['h2', {}, 'Giriş'], ['p', {}, 'Numaranızla girin.']] },
            }]
          }
          if (name === 'topluluklar') {
            return [{
              stem: 'topluluklar/ieee-gazi',
              name: 'IEEE Gazi',
              category: 'Teknoloji',
              description: 'Mühendislik topluluğu.',
              isActive: true,
              campus: 'Maltepe',
            }]
          }
          if (name === 'baglantilar') {
            return [{
              title: 'OBS',
              description: 'Öğrenci Bilgi Sistemi',
              url: 'https://obs.gazi.edu.tr',
              category: 'akademik',
              order: 1,
            }]
          }
          if (name === 'uygulamalar') {
            return [{
              name: 'AGNO Hesaplayıcı',
              developer: 'Öğrenciler',
              description: 'Not ortalaması aracı',
              sourceType: 'student-oss',
              status: 'fikir',
              platforms: ['web'],
            }]
          }
          return []
        },
      }),
    }))

    Object.assign(globalThis, {
      defineEventHandler: (fn: (event: unknown) => Promise<string>) => fn,
      useRuntimeConfig: () => ({
        public: {
          siteUrl: 'https://gazirehber.wiki',
          githubRepo: 'Squezilia/gazirehber',
        },
      }),
      setResponseHeader: (_event: unknown, name: string, value: string) => {
        capturedHeaders[name] = value
      },
    })

    const mod = await import('../server/routes/llms-full.txt')
    fullHandler = mod.default as (event: unknown) => Promise<string>
  })

  beforeEach(() => {
    capturedHeaders = {}
  })

  afterAll(() => {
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

  it('dumps all four collections with UTF-8, Cache-Control, and noindex headers', async () => {
    const result = await fullHandler({})

    expect(capturedHeaders['Content-Type']).toBe('text/plain; charset=utf-8')
    expect(capturedHeaders['Cache-Control']).toBe('public, max-age=300')
    expect(capturedHeaders['X-Robots-Tag']).toBe('noindex, follow')
    expect(result).toContain('# Gazi Rehber — Tam İçerik Dökümü (llms-full.txt)')
    expect(result).toContain('#### OBS ve BYS Rehberi')
    expect(result).toContain('- Markdown: https://gazirehber.wiki/rehber/obs-bys-rehberi.md')
    expect(result).toContain('Numaranızla girin.')
    expect(result).toContain('### IEEE Gazi')
    expect(result).toContain('- Markdown: https://gazirehber.wiki/topluluklar/ieee-gazi.md')
    expect(result).toContain('- [OBS](https://obs.gazi.edu.tr): Öğrenci Bilgi Sistemi')
    expect(result).toContain('### AGNO Hesaplayıcı')
    expect(EMOJI_PATTERN.test(result)).toBe(false)
  })
})
