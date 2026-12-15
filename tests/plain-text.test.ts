import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it, mock } from 'bun:test'
import {
  formatAppsPlainText,
  formatClubDetailPlainText,
  formatClubsIndexPlainText,
  formatGuidePlainText,
  formatGuidesIndexPlainText,
  formatKatkiPlainText,
  formatLinksPlainText,
  formatLlmsFullTxt,
  minimarkToMarkdown,
  negotiateTextContentType,
  prefersPlainText,
  resolveMarkdownAliasPath,
  shouldNegotiatePath,
  type PlainTextApp,
  type PlainTextClub,
  type PlainTextGuide,
  type PlainTextLink,
} from '../server/utils/plainText'

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u
const ROOT = resolve(import.meta.dir, '..')

describe('prefersPlainText & negotiateTextContentType (HTTP Accept negotiation)', () => {
  it('returns true / matching MIME when client explicitly requests text/markdown or text/plain', () => {
    expect(prefersPlainText('text/plain')).toBe(true)
    expect(prefersPlainText('text/plain; charset=utf-8')).toBe(true)
    expect(prefersPlainText('text/plain, */*;q=0.5')).toBe(true)
    expect(prefersPlainText('text/plain;q=1.0, text/html;q=0.8')).toBe(true)
    expect(prefersPlainText('text/plain;q=0.9, text/html;q=0.9')).toBe(true)

    expect(negotiateTextContentType('text/markdown')).toBe('text/markdown')
    expect(negotiateTextContentType('text/markdown; charset=utf-8')).toBe('text/markdown')
    expect(negotiateTextContentType('text/markdown, text/plain;q=0.9, text/html;q=0.8')).toBe('text/markdown')
    expect(negotiateTextContentType('text/markdown;q=0.9, text/plain;q=0.9')).toBe('text/markdown')
    expect(negotiateTextContentType('text/plain;q=1.0, text/markdown;q=0.5')).toBe('text/plain')
    expect(prefersPlainText('text/markdown')).toBe(true)
  })

  it('returns false / null for browser Accept headers, wildcards, empty, or lower-q text types', () => {
    expect(prefersPlainText(undefined)).toBe(false)
    expect(prefersPlainText('')).toBe(false)
    expect(prefersPlainText('*/*')).toBe(false)
    expect(prefersPlainText('text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8')).toBe(false)
    expect(prefersPlainText('text/html;q=1.0, text/plain;q=0.5')).toBe(false)
    expect(prefersPlainText('text/html;q=1.0, text/markdown;q=0.5')).toBe(false)
    expect(prefersPlainText('text/plain;q=0')).toBe(false)
    expect(prefersPlainText('text/markdown;q=0')).toBe(false)
    expect(prefersPlainText('application/json')).toBe(false)
    expect(negotiateTextContentType('text/html, */*;q=0.8')).toBeNull()
  })
})

describe('resolveMarkdownAliasPath', () => {
  it('maps direct .md URLs to canonical routes and rejects skipped or non-markdown paths', () => {
    expect(resolveMarkdownAliasPath('/index.md')).toBe('/')
    expect(resolveMarkdownAliasPath('/rehber.md')).toBe('/rehber')
    expect(resolveMarkdownAliasPath('/rehber/obs-bys-rehberi.md')).toBe('/rehber/obs-bys-rehberi')
    expect(resolveMarkdownAliasPath('/topluluklar/ieee-gazi.md')).toBe('/topluluklar/ieee-gazi')
    expect(resolveMarkdownAliasPath('/baglantilar.md')).toBe('/baglantilar')
    expect(resolveMarkdownAliasPath('/uygulamalar.md')).toBe('/uygulamalar')
    expect(resolveMarkdownAliasPath('/katki.md')).toBe('/katki')

    expect(resolveMarkdownAliasPath('/rehber/obs-bys-rehberi')).toBeNull()
    expect(resolveMarkdownAliasPath('/api/content/rehber.md')).toBeNull()
    expect(resolveMarkdownAliasPath('/_nuxt/chunk.md')).toBeNull()
    expect(resolveMarkdownAliasPath('/.well-known/security.md')).toBeNull()
    expect(resolveMarkdownAliasPath('/.md')).toBeNull()
    expect(resolveMarkdownAliasPath('/foo.bar.md')).toBeNull()
  })
})

describe('shouldNegotiatePath', () => {
  it('allows page routes and skips API, internal, well-known, and static files', () => {
    expect(shouldNegotiatePath('/')).toBe(true)
    expect(shouldNegotiatePath('/rehber')).toBe(true)
    expect(shouldNegotiatePath('/rehber/obs-bys-rehberi')).toBe(true)
    expect(shouldNegotiatePath('/topluluklar/gazi-acik-kaynak-toplulugu')).toBe(true)

    expect(shouldNegotiatePath('/api/report')).toBe(false)
    expect(shouldNegotiatePath('/_nuxt/entry.js')).toBe(false)
    expect(shouldNegotiatePath('/__nuxt_content/rehber/sql_dump.txt')).toBe(false)
    expect(shouldNegotiatePath('/@vite/client')).toBe(false)
    expect(shouldNegotiatePath('/.well-known/security.txt')).toBe(false)
    expect(shouldNegotiatePath('/llms.txt')).toBe(false)
    expect(shouldNegotiatePath('/llms-full.txt')).toBe(false)
    expect(shouldNegotiatePath('/humans.txt')).toBe(false)
    expect(shouldNegotiatePath('/robots.txt')).toBe(false)
    expect(shouldNegotiatePath('/sw.js')).toBe(false)
    expect(shouldNegotiatePath('/manifest.webmanifest')).toBe(false)
    expect(shouldNegotiatePath('/logo.svg')).toBe(false)
  })
})

describe('minimarkToMarkdown & plain-text formatters', () => {
  it('serializes headings, paragraphs, inline formatting, lists, quotes, and tables cleanly', () => {
    const body = {
      type: 'minimark',
      value: [
        ['h2', { id: 'baslik' }, 'İlk Adımlar'],
        ['p', {}, 'Önce ', ['strong', {}, 'BYS'], ' girişi yapın ve ', ['a', { href: 'https://bys.gazi.edu.tr' }, 'portalı'], ' açın.'],
        ['blockquote', {}, ['p', {}, 'Önemli not: Süreyi kaçırmayın.']],
        ['ol', {}, ['li', {}, 'Dilekçe yaz'], ['li', {}, 'Sekreterliğe ver']],
        ['ul', {}, ['li', {}, ['code', {}, 'obs.gazi.edu.tr']]],
      ],
    }

    const md = minimarkToMarkdown(body)
    expect(md).toContain('## İlk Adımlar')
    expect(md).toContain('Önce **BYS** girişi yapın ve [portalı](https://bys.gazi.edu.tr) açın.')
    expect(md).toContain('> Önemli not: Süreyi kaçırmayın.')
    expect(md).toContain('1. Dilekçe yaz\n2. Sekreterliğe ver')
    expect(md).toContain('- `obs.gazi.edu.tr`')
  })

  it('formats guide, directories, and katki pages without emojis', () => {
    const guide: PlainTextGuide = {
      path: '/rehber/obs-bys-rehberi',
      title: 'OBS ve BYS Rehberi',
      description: 'İlk giriş adımları.',
      category: 'yeni-baslayanlar',
      officialUrl: 'https://obs.gazi.edu.tr',
      updatedAt: '2026-12-15',
      tags: ['obs', 'bys'],
      body: {
        type: 'minimark',
        value: [['h2', {}, 'Giriş'], ['p', {}, 'Öğrenci numaranız ile giriş yapın.']],
      },
    }

    const guideOut = formatGuidePlainText(guide, 'https://gazirehber.wiki')
    expect(guideOut).toContain('# OBS ve BYS Rehberi')
    expect(guideOut).toContain('- Resmi Kaynak: https://obs.gazi.edu.tr')
    expect(guideOut).toContain('## Giriş')
    expect(EMOJI_PATTERN.test(guideOut)).toBe(false)

    const guidesIndex = formatGuidesIndexPlainText([guide], 'https://gazirehber.wiki', 'yeni-baslayanlar')
    expect(guidesIndex).toContain('Yeni Başlayanlar')
    expect(guidesIndex).toContain('https://gazirehber.wiki/rehber/obs-bys-rehberi')

    const club: PlainTextClub = {
      stem: 'topluluklar/ornek-kulup',
      name: 'Örnek Kulüp',
      category: 'Teknoloji',
      description: 'Kısa açıklama.',
      about: 'Uzun açıklama.',
      isActive: true,
      campus: 'Maltepe',
      links: { website: 'https://example.com' },
    }
    expect(formatClubsIndexPlainText([club])).toContain('https://gazirehber.wiki/topluluklar/ornek-kulup')
    expect(formatClubDetailPlainText(club, 'ornek-kulup')).toContain('## Topluluk Hakkında')

    const link: PlainTextLink = {
      title: 'OBS',
      description: 'Öğrenci Bilgi Sistemi',
      url: 'https://obs.gazi.edu.tr',
      category: 'akademik',
    }
    expect(formatLinksPlainText([link])).toContain('- [OBS](https://obs.gazi.edu.tr)')

    const app: PlainTextApp = {
      name: 'AGNO Hesaplayıcı',
      developer: 'Öğrenciler',
      description: 'Ortalama aracı',
      sourceType: 'student-oss',
      status: 'fikir',
      platforms: ['web'],
    }
    expect(formatAppsPlainText([app])).toContain('## AGNO Hesaplayıcı')
    expect(formatKatkiPlainText('https://gazirehber.wiki', 'Squezilia/gazirehber')).toContain('POST https://gazirehber.wiki/api/report')

    const fullOut = formatLlmsFullTxt({
      siteUrl: 'https://gazirehber.wiki',
      githubRepo: 'Squezilia/gazirehber',
      guides: [guide],
      clubs: [club],
      links: [link],
      apps: [app],
    })
    expect(fullOut).toContain('# Gazi Rehber — Tam İçerik Dökümü (llms-full.txt)')
    expect(fullOut).toContain('#### OBS ve BYS Rehberi')
    expect(fullOut).toContain('### Örnek Kulüp')
    expect(fullOut).toContain('- [OBS](https://obs.gazi.edu.tr)')
    expect(fullOut).toContain('### AGNO Hesaplayıcı')
    expect(EMOJI_PATTERN.test(fullOut)).toBe(false)
  })
})

describe('Accept: text/plain Nitro middleware', () => {
  const globalBackup = new Map<string, PropertyDescriptor | undefined>()
  const nitroGlobals = [
    'defineEventHandler',
    'getRequestURL',
    'getHeader',
    'appendResponseHeader',
    'setResponseHeader',
    'setResponseStatus',
    'useRuntimeConfig',
  ] as const

  let capturedHeaders: Record<string, string> = {}
  let appendedHeaders: Array<[string, string]> = []
  let capturedStatus: number | undefined
  let mockGuide: PlainTextGuide | null = null
  let middleware: (event: { method: string, url: string, accept?: string }) => Promise<string | undefined>

  beforeAll(async () => {
    for (const key of nitroGlobals) {
      globalBackup.set(key, Object.getOwnPropertyDescriptor(globalThis, key))
    }

    mock.module('@nuxt/content/server', () => ({
      queryCollection: (_event: unknown, name: string) => ({
        select: () => ({
          all: async () => (name === 'rehber' && mockGuide ? [mockGuide] : []),
        }),
        path: () => ({
          first: async () => (name === 'rehber' ? mockGuide : null),
        }),
        all: async () => [],
        count: async () => 0,
      }),
    }))

    Object.assign(globalThis, {
      defineEventHandler: (fn: typeof middleware) => fn,
      getRequestURL: (event: { url: string }) => new URL(event.url, 'https://gazirehber.wiki'),
      getHeader: (event: { accept?: string }, name: string) =>
        name.toLowerCase() === 'accept' ? event.accept : undefined,
      appendResponseHeader: (_event: unknown, name: string, value: string) => {
        appendedHeaders.push([name, value])
      },
      setResponseHeader: (_event: unknown, name: string, value: string) => {
        capturedHeaders[name] = value
      },
      setResponseStatus: (_event: unknown, code: number) => {
        capturedStatus = code
      },
      useRuntimeConfig: () => ({
        public: {
          siteUrl: 'https://gazirehber.wiki',
          githubRepo: 'Squezilia/gazirehber',
        },
      }),
    })

    const mod = await import('../server/middleware/text-plain')
    middleware = mod.default as typeof middleware
  })

  beforeEach(() => {
    capturedHeaders = {}
    appendedHeaders = []
    capturedStatus = undefined
    mockGuide = {
      path: '/rehber/obs-bys-rehberi',
      title: 'OBS ve BYS Kullanım Rehberi',
      description: 'Özet.',
      category: 'yeni-baslayanlar',
      body: { type: 'minimark', value: [['p', {}, 'İçerik metni.']] },
    }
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

  it('passes through normal browser HTML requests while appending Vary: Accept', async () => {
    const res = await middleware({
      method: 'GET',
      url: '/rehber/obs-bys-rehberi',
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    })
    expect(res).toBeUndefined()
    expect(appendedHeaders).toContainEqual(['Vary', 'Accept'])
    expect(capturedHeaders['Content-Type']).toBeUndefined()
  })

  it('returns Content-Type: text/plain; charset=utf-8 for Accept: text/plain guide requests', async () => {
    const res = await middleware({
      method: 'GET',
      url: '/rehber/obs-bys-rehberi',
      accept: 'text/plain',
    })
    expect(capturedHeaders['Content-Type']).toBe('text/plain; charset=utf-8')
    expect(appendedHeaders).toContainEqual(['Vary', 'Accept'])
    expect(res).toContain('# OBS ve BYS Kullanım Rehberi')
    expect(res).toContain('İçerik metni.')
  })

  it('returns Content-Type: text/markdown; charset=utf-8 for Accept: text/markdown guide requests', async () => {
    const res = await middleware({
      method: 'GET',
      url: '/rehber/obs-bys-rehberi',
      accept: 'text/markdown, text/html;q=0.8',
    })
    expect(capturedHeaders['Content-Type']).toBe('text/markdown; charset=utf-8')
    expect(appendedHeaders).toContainEqual(['Vary', 'Accept'])
    expect(res).toContain('# OBS ve BYS Kullanım Rehberi')
    expect(res).toContain('İçerik metni.')
  })

  it('serves direct .md URLs as text/markdown with noindex and canonical Link header even for browser Accept', async () => {
    const res = await middleware({
      method: 'GET',
      url: '/rehber/obs-bys-rehberi.md',
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    })
    expect(capturedHeaders['Content-Type']).toBe('text/markdown; charset=utf-8')
    expect(capturedHeaders['X-Robots-Tag']).toBe('noindex, follow')
    expect(capturedHeaders.Link).toBe('<https://gazirehber.wiki/rehber/obs-bys-rehberi>; rel="canonical"')
    expect(res).toContain('# OBS ve BYS Kullanım Rehberi')
    expect(res).toContain('İçerik metni.')
  })

  it('returns 404 text/markdown with noindex, nofollow when a .md guide does not exist', async () => {
    mockGuide = null
    const res = await middleware({
      method: 'GET',
      url: '/rehber/olmayan.md',
    })
    expect(capturedStatus).toBe(404)
    expect(capturedHeaders['Content-Type']).toBe('text/markdown; charset=utf-8')
    expect(capturedHeaders['X-Robots-Tag']).toBe('noindex, nofollow')
    expect(res).toContain('404 Not Found')
  })

  it('returns 404 text/plain when requested guide does not exist', async () => {
    mockGuide = null
    const res = await middleware({
      method: 'GET',
      url: '/rehber/olmayan',
      accept: 'text/plain',
    })
    expect(capturedStatus).toBe(404)
    expect(capturedHeaders['Content-Type']).toBe('text/plain; charset=utf-8')
    expect(res).toContain('404 Not Found')
  })
})

describe('security.txt, SECURITY.md, and humans.txt standards', () => {
  it('provides RFC 9116 compliant public/.well-known/security.txt and SECURITY.md', () => {
    const securityTxtPath = resolve(ROOT, 'public/.well-known/security.txt')
    const policyPath = resolve(ROOT, 'SECURITY.md')

    expect(existsSync(securityTxtPath)).toBe(true)
    expect(existsSync(policyPath)).toBe(true)

    const securityTxt = readFileSync(securityTxtPath, 'utf8')
    expect(securityTxt).toMatch(/^Contact:\s+https:\/\/github\.com\/Squezilia\/gazirehber\/security\/advisories\/new/m)
    expect(securityTxt).toMatch(/^Expires:\s+\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z|^\s*Expires:\s+\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/m)
    expect(securityTxt).toMatch(/^Preferred-Languages:\s+tr,\s*en/m)
    expect(securityTxt).toMatch(/^Canonical:\s+https:\/\/gazirehber\.wiki\/\.well-known\/security\.txt/m)
    expect(securityTxt).toMatch(/^Policy:\s+https:\/\/github\.com\/Squezilia\/gazirehber\/blob\/main\/SECURITY\.md/m)
    expect(EMOJI_PATTERN.test(securityTxt)).toBe(false)

    const policy = readFileSync(policyPath, 'utf8')
    expect(policy).toContain('gazi.edu.tr')
    expect(policy).toContain('Safe Harbor')
    expect(EMOJI_PATTERN.test(policy)).toBe(false)
  })

  it('provides clean public/humans.txt without emojis', () => {
    const humansPath = resolve(ROOT, 'public/humans.txt')
    expect(existsSync(humansPath)).toBe(true)

    const humans = readFileSync(humansPath, 'utf8')
    expect(humans).toContain('/* TEAM */')
    expect(humans).toContain('/* SITE */')
    expect(humans).toContain('Gazi Rehber')
    expect(EMOJI_PATTERN.test(humans)).toBe(false)
  })
})
