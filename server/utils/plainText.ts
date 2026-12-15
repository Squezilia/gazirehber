import {
  BAGLANTI_CATEGORIES,
  PLATFORM_LABELS,
  REHBER_CATEGORIES,
  UYGULAMA_STATUSES,
  type BaglantiCategory,
  type RehberCategory,
  type UygulamaPlatform,
  type UygulamaStatus,
} from '../../shared/constants/categories'
import type { LlmsGuideEntry } from './github'

const DEFAULT_SITE_URL = 'https://gazirehber.wiki'
const DEFAULT_GITHUB_REPO = 'Squezilia/gazirehber'

const REHBER_CATEGORY_ORDER: readonly RehberCategory[] = [
  'yeni-baslayanlar',
  'burokrasi',
  'kampus',
  'akademik',
]

const BAGLANTI_CATEGORY_ORDER: readonly BaglantiCategory[] = [
  'akademik',
  'kampus',
  'fakulte',
  'burokrasi',
]

const SKIP_PATH_PREFIXES = [
  '/api/',
  '/_nuxt/',
  '/__',
  '/@',
  '/.well-known/',
]

const SKIP_EXACT_PATHS = new Set([
  '/llms.txt',
  '/llms-full.txt',
  '/robots.txt',
  '/humans.txt',
  '/manifest.webmanifest',
  '/sw.js',
  '/favicon.ico',
  '/favicon.svg',
  '/logo.svg',
])

const STATIC_EXT_PATTERN = /\.[a-z0-9]{2,8}$/i

export type MinimarkNode = string | [string, Record<string, unknown>, ...MinimarkNode[]]

export interface MinimarkBody {
  type?: string
  value?: MinimarkNode[]
}

export interface PlainTextGuide extends LlmsGuideEntry {
  tags?: string[]
  updatedAt?: string
  body?: MinimarkBody | unknown
}

export interface PlainTextClub {
  id?: string
  stem?: string
  name: string
  shortCode?: string
  category: string
  description: string
  about?: string
  tags?: string[]
  isActive?: boolean
  verifiedTerm?: string
  verifiedAt?: string
  memberCount?: string
  meetingSchedule?: string
  campus?: string
  events?: Array<{
    date: string
    title: string
    location: string
    status?: string
  }>
  links?: Record<string, string | undefined>
}

export interface PlainTextLink {
  title: string
  description: string
  url: string
  category: BaglantiCategory
  featured?: boolean
  order?: number
}

export interface PlainTextApp {
  name: string
  developer: string
  description: string
  sourceType: 'student-oss' | 'official'
  status?: UygulamaStatus
  platforms?: UygulamaPlatform[]
  url?: string
  repoUrl?: string
  badgeText?: string
}

function parseQuality(params: string[]): number {
  for (const param of params) {
    const [key, rawValue] = param.split('=').map(part => part.trim())
    if (key?.toLowerCase() === 'q' && rawValue !== undefined) {
      const parsed = Number.parseFloat(rawValue)
      if (!Number.isNaN(parsed)) {
        return Math.max(0, Math.min(1, parsed))
      }
    }
  }
  return 1
}

export type NegotiatedTextType = 'text/markdown' | 'text/plain'

/**
 * Resolves whether an HTTP Accept header explicitly prefers text/markdown or text/plain
 * over text/html (with quality >= text/html when text/html is also present).
 * Never triggers on wildcard-only headers like "*\/*" or standard browser Accept headers.
 */
export function negotiateTextContentType(acceptHeader: string | undefined): NegotiatedTextType | null {
  if (!acceptHeader || !acceptHeader.trim()) {
    return null
  }

  let markdownQ = -1
  let plainQ = -1
  let htmlQ = -1

  for (const entry of acceptHeader.split(',')) {
    const parts = entry.split(';').map(part => part.trim()).filter(Boolean)
    const mediaType = parts[0]?.toLowerCase()
    if (!mediaType) {
      continue
    }

    const q = parseQuality(parts.slice(1))
    if (mediaType === 'text/markdown') {
      markdownQ = Math.max(markdownQ, q)
    }
    else if (mediaType === 'text/plain') {
      plainQ = Math.max(plainQ, q)
    }
    else if (mediaType === 'text/html' || mediaType === 'application/xhtml+xml') {
      htmlQ = Math.max(htmlQ, q)
    }
  }

  const bestTextQ = Math.max(markdownQ, plainQ)
  if (bestTextQ <= 0) {
    return null
  }

  if (htmlQ >= 0 && bestTextQ < htmlQ) {
    return null
  }

  if (markdownQ > 0 && markdownQ >= plainQ) {
    return 'text/markdown'
  }

  return 'text/plain'
}

/**
 * Returns true when an HTTP Accept header explicitly requests text/markdown or text/plain
 * with quality >= text/html (if text/html is also present).
 */
export function prefersPlainText(acceptHeader: string | undefined): boolean {
  return negotiateTextContentType(acceptHeader) !== null
}

/**
 * Maps a direct `.md` URL alias (e.g. `/rehber/obs-bys-rehberi.md`, `/topluluklar.md`, `/index.md`)
 * to its underlying canonical route path. Returns null for non-`.md` paths or skipped prefixes.
 */
export function resolveMarkdownAliasPath(rawPathname: string): string | null {
  const normalized = normalizePathname(rawPathname)

  if (!normalized.toLowerCase().endsWith('.md') || normalized.length <= 3) {
    return null
  }

  for (const prefix of SKIP_PATH_PREFIXES) {
    if (normalized.startsWith(prefix)) {
      return null
    }
  }

  const withoutExt = normalized.slice(0, -3)
  if (!withoutExt || withoutExt === '/' || withoutExt.endsWith('/')) {
    return null
  }

  const target = withoutExt === '/index' ? '/' : withoutExt

  return shouldNegotiatePath(target) ? target : null
}

/**
 * Checks whether a URL pathname is a content/page route eligible for Accept: text/plain negotiation.
 */
export function shouldNegotiatePath(pathname: string): boolean {
  const normalized = normalizePathname(pathname)

  if (SKIP_EXACT_PATHS.has(normalized)) {
    return false
  }

  for (const prefix of SKIP_PATH_PREFIXES) {
    if (normalized.startsWith(prefix)) {
      return false
    }
  }

  if (STATIC_EXT_PATTERN.test(normalized)) {
    return false
  }

  return true
}

export function normalizePathname(rawPathname: string): string {
  const trimmed = rawPathname.trim()
  if (!trimmed || trimmed === '/') {
    return '/'
  }
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return withLeadingSlash.replace(/\/+$/, '') || '/'
}

export function normalizeBaseUrl(siteUrl?: string): string {
  const trimmed = siteUrl?.trim() || DEFAULT_SITE_URL
  return trimmed.replace(/\/+$/, '')
}

import { extractClubSlug } from './content'

function renderInlineNodes(nodes: MinimarkNode[]): string {
  return nodes.map(node => renderInlineNode(node)).join('')
}

function renderInlineNode(node: MinimarkNode): string {
  if (typeof node === 'string') {
    return node
  }
  if (!Array.isArray(node) || node.length < 2) {
    return ''
  }

  const [tag, props = {}, ...children] = node
  const inner = renderInlineNodes(children)

  switch (tag) {
    case 'strong':
    case 'b':
      return `**${inner}**`
    case 'em':
    case 'i':
      return `*${inner}*`
    case 'code':
      return `\`${inner}\``
    case 'a': {
      const href = typeof props.href === 'string' ? props.href.trim() : ''
      if (!href || href.startsWith('#')) {
        return inner
      }
      return inner && inner !== href ? `[${inner}](${href})` : href
    }
    case 'br':
      return '\n'
    default:
      return inner
  }
}

function renderBlockNode(node: MinimarkNode, listDepth = 0): string {
  if (typeof node === 'string') {
    return node.trim()
  }
  if (!Array.isArray(node) || node.length < 2) {
    return ''
  }

  const [tag, props = {}, ...children] = node

  switch (tag) {
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6': {
      const level = Number(tag.slice(1))
      const text = renderInlineNodes(children).trim()
      return text ? `${'#'.repeat(level)} ${text}` : ''
    }
    case 'p':
      return renderInlineNodes(children).trim()
    case 'blockquote': {
      const content = children
        .map(child => renderBlockNode(child, listDepth))
        .filter(Boolean)
        .join('\n\n')
      return content
        .split('\n')
        .map(line => `> ${line}`)
        .join('\n')
    }
    case 'ul':
    case 'ol': {
      const indent = '  '.repeat(listDepth)
      let index = 1
      const items: string[] = []
      for (const child of children) {
        if (!Array.isArray(child) || child[0] !== 'li') {
          continue
        }
        const [, , ...liChildren] = child
        const parts: string[] = []
        const nested: string[] = []
        for (const liChild of liChildren) {
          if (Array.isArray(liChild) && (liChild[0] === 'ul' || liChild[0] === 'ol')) {
            nested.push(renderBlockNode(liChild, listDepth + 1))
          }
          else if (Array.isArray(liChild) && liChild[0] === 'p') {
            parts.push(renderInlineNodes(liChild.slice(2) as MinimarkNode[]).trim())
          }
          else {
            parts.push(renderInlineNode(liChild))
          }
        }
        const marker = tag === 'ol' ? `${index++}.` : '-'
        const line = `${indent}${marker} ${parts.join('').trim()}`
        items.push(nested.length > 0 ? `${line}\n${nested.join('\n')}` : line)
      }
      return items.join('\n')
    }
    case 'pre': {
      const codeText = renderInlineNodes(children).replace(/^`|`$/g, '').trimEnd()
      const lang = typeof props.language === 'string' ? props.language : ''
      return `\`\`\`${lang}\n${codeText}\n\`\`\``
    }
    case 'hr':
      return '---'
    case 'table': {
      const rows: string[][] = []
      const collectRows = (n: MinimarkNode) => {
        if (!Array.isArray(n))
          return
        const [t, , ...kids] = n
        if (t === 'tr') {
          const cells = kids
            .filter((k): k is [string, Record<string, unknown>, ...MinimarkNode[]] =>
              Array.isArray(k) && (k[0] === 'th' || k[0] === 'td'),
            )
            .map(cell => renderInlineNodes(cell.slice(2) as MinimarkNode[]).replace(/\s+/g, ' ').trim())
          if (cells.length > 0)
            rows.push(cells)
        }
        else {
          for (const k of kids)
            collectRows(k)
        }
      }
      for (const child of children)
        collectRows(child)

      if (rows.length === 0)
        return ''

      const [header, ...bodyRows] = rows
      if (!header)
        return ''
      const headerLine = `| ${header.join(' | ')} |`
      const sepLine = `| ${header.map(() => '---').join(' | ')} |`
      const dataLines = bodyRows.map(r => `| ${r.join(' | ')} |`)
      return [headerLine, sepLine, ...dataLines].join('\n')
    }
    case 'wiki-callout': {
      const title = typeof props.title === 'string' && props.title.trim() ? `**${props.title.trim()}**\n` : ''
      const content = children
        .map(child => renderBlockNode(child, listDepth))
        .filter(Boolean)
        .join('\n\n')
      return `${title}${content}`
        .split('\n')
        .map(line => `> ${line}`)
        .join('\n')
    }
    default: {
      const blockText = children
        .map(child => renderBlockNode(child, listDepth))
        .filter(Boolean)
        .join('\n\n')
      return blockText || renderInlineNodes(children).trim()
    }
  }
}

/**
 * Serializes a @nuxt/content v3 minimark body AST into clean Markdown plain text.
 */
export function minimarkToMarkdown(body: unknown): string {
  if (!body || typeof body !== 'object') {
    return ''
  }

  const value = (body as MinimarkBody).value
  if (!Array.isArray(value)) {
    return ''
  }

  return value
    .map(node => renderBlockNode(node))
    .filter(Boolean)
    .join('\n\n')
    .trim()
}

export function formatGuidePlainText(guide: PlainTextGuide, siteUrl?: string): string {
  const baseUrl = normalizeBaseUrl(siteUrl)
  const categoryLabel = REHBER_CATEGORIES[guide.category as RehberCategory]?.label ?? guide.category
  const url = `${baseUrl}${normalizePathname(guide.path)}`

  const lines: string[] = [
    `# ${guide.title.trim()}`,
    '',
    `> ${guide.description.trim()}`,
    '',
    `- URL: ${url}`,
    `- Kategori: ${categoryLabel} (${guide.category})`,
  ]

  if (guide.officialUrl?.trim()) {
    lines.push(`- Resmi Kaynak: ${guide.officialUrl.trim()}`)
  }
  if (guide.updatedAt?.trim()) {
    lines.push(`- Son Güncelleme: ${guide.updatedAt.trim()}`)
  }
  if (guide.tags && guide.tags.length > 0) {
    lines.push(`- Etiketler: ${guide.tags.join(', ')}`)
  }

  const bodyMarkdown = minimarkToMarkdown(guide.body)
  if (bodyMarkdown) {
    lines.push('', bodyMarkdown)
  }

  lines.push('', '---', `Kaynak: ${baseUrl}/llms.txt`, '')
  return lines.join('\n')
}

export function formatGuidesIndexPlainText(
  guides: LlmsGuideEntry[],
  siteUrl?: string,
  categoryFilter?: string,
): string {
  const baseUrl = normalizeBaseUrl(siteUrl)
  const activeCategory = categoryFilter && categoryFilter in REHBER_CATEGORIES
    ? (categoryFilter as RehberCategory)
    : undefined

  const filtered = activeCategory
    ? guides.filter(g => g.category === activeCategory)
    : guides

  const heading = activeCategory
    ? `# Gazi Rehber — ${REHBER_CATEGORIES[activeCategory].label} Rehberleri`
    : '# Gazi Rehber — Öğrenci Rehberleri'

  const lines: string[] = [
    heading,
    '',
    `> Toplam ${filtered.length} rehber. Herhangi bir rehberi düz metin okumak için ilgili URL'ye \`Accept: text/plain\` ile istek atabilirsiniz.`,
    '',
  ]

  if (filtered.length === 0) {
    lines.push('Bu kategoride henüz yayınlanmış rehber bulunmuyor.', '')
    return lines.join('\n')
  }

  const order = activeCategory ? [activeCategory] : REHBER_CATEGORY_ORDER
  for (const cat of order) {
    const items = filtered
      .filter(g => g.category === cat)
      .sort((a, b) => a.title.localeCompare(b.title, 'tr'))
    if (items.length === 0)
      continue

    lines.push(`## ${REHBER_CATEGORIES[cat].label}`, '')
    for (const guide of items) {
      const url = `${baseUrl}${normalizePathname(guide.path)}`
      const official = guide.officialUrl?.trim() ? ` (Resmi Kaynak: ${guide.officialUrl.trim()})` : ''
      lines.push(`- [${guide.title}](${url}): ${guide.description}${official}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

export function formatClubsIndexPlainText(clubs: PlainTextClub[], siteUrl?: string): string {
  const baseUrl = normalizeBaseUrl(siteUrl)
  const sorted = [...clubs].sort((a, b) => a.name.localeCompare(b.name, 'tr'))

  const lines: string[] = [
    '# Gazi Rehber — Öğrenci Toplulukları',
    '',
    `> Gazi Üniversitesi öğrenci toplulukları dizini (${sorted.length} topluluk).`,
    '',
  ]

  if (sorted.length === 0) {
    lines.push('Henüz kayıtlı topluluk bulunmuyor.', '')
    return lines.join('\n')
  }

  for (const club of sorted) {
    const slug = extractClubSlug(club)
    const status = club.isActive === false ? 'Pasif' : 'Aktif'
    const url = `${baseUrl}/topluluklar/${slug}`
    lines.push(`- [${club.name}](${url}) [${club.category} · ${status}]: ${club.description}`)
  }

  lines.push('')
  return lines.join('\n')
}

export function formatClubDetailPlainText(club: PlainTextClub, slug: string, siteUrl?: string): string {
  const baseUrl = normalizeBaseUrl(siteUrl)
  const status = club.isActive === false ? 'Pasif' : 'Aktif'
  const lines: string[] = [
    `# ${club.name}`,
    '',
    `> ${club.description}`,
    '',
    `- URL: ${baseUrl}/topluluklar/${slug}`,
    `- Kategori: ${club.category}`,
    `- Durum: ${status}`,
  ]

  if (club.campus)
    lines.push(`- Kampüs: ${club.campus}`)
  if (club.meetingSchedule)
    lines.push(`- Toplantı Zamanı: ${club.meetingSchedule}`)
  if (club.memberCount)
    lines.push(`- Üye Sayısı: ${club.memberCount}`)
  if (club.verifiedTerm)
    lines.push(`- Doğrulama Dönemi: ${club.verifiedTerm}`)
  if (club.verifiedAt)
    lines.push(`- Son Doğrulama: ${club.verifiedAt}`)
  if (club.tags && club.tags.length > 0)
    lines.push(`- İlgi Alanları: ${club.tags.join(', ')}`)

  if (club.about?.trim()) {
    lines.push('', '## Topluluk Hakkında', '', club.about.trim())
  }

  if (club.events && club.events.length > 0) {
    lines.push('', '## Etkinlikler', '')
    for (const ev of club.events) {
      lines.push(`- ${ev.date} — ${ev.title} (${ev.location})${ev.status ? ` [${ev.status}]` : ''}`)
    }
  }

  if (club.links) {
    const entries = Object.entries(club.links).filter(([, v]) => Boolean(v))
    if (entries.length > 0) {
      lines.push('', '## İletişim ve Bağlantılar', '')
      for (const [key, value] of entries) {
        lines.push(`- ${key}: ${value}`)
      }
    }
  }

  lines.push('')
  return lines.join('\n')
}

export function formatLinksPlainText(links: PlainTextLink[], siteUrl?: string): string {
  const baseUrl = normalizeBaseUrl(siteUrl)
  const sorted = [...links].sort((a, b) => {
    const diff = (a.order ?? 999) - (b.order ?? 999)
    return diff !== 0 ? diff : a.title.localeCompare(b.title, 'tr')
  })

  const lines: string[] = [
    '# Gazi Rehber — Resmi Bağlantılar',
    '',
    `> Gazi Üniversitesi resmi öğrenci portalları ve hizmet bağlantıları (${sorted.length} bağlantı).`,
    `- Sayfa: ${baseUrl}/baglantilar`,
    '',
  ]

  if (sorted.length === 0) {
    lines.push('Henüz kayıtlı bağlantı bulunmuyor.', '')
    return lines.join('\n')
  }

  for (const cat of BAGLANTI_CATEGORY_ORDER) {
    const items = sorted.filter(l => l.category === cat)
    if (items.length === 0)
      continue
    lines.push(`## ${BAGLANTI_CATEGORIES[cat].label}`, '')
    for (const item of items) {
      lines.push(`- [${item.title}](${item.url}): ${item.description}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

export function formatAppsPlainText(apps: PlainTextApp[], siteUrl?: string): string {
  const baseUrl = normalizeBaseUrl(siteUrl)
  const sorted = [...apps].sort((a, b) => a.name.localeCompare(b.name, 'tr'))

  const lines: string[] = [
    '# Gazi Rehber — Uygulamalar ve Öğrenci Araçları',
    '',
    `> Öğrenci yapımı açık kaynak araçlar, resmi uygulamalar ve proje fikirleri (${sorted.length} kayıt).`,
    `- Sayfa: ${baseUrl}/uygulamalar`,
    '',
  ]

  if (sorted.length === 0) {
    lines.push('Henüz kayıtlı uygulama bulunmuyor.', '')
    return lines.join('\n')
  }

  for (const app of sorted) {
    const statusLabel = UYGULAMA_STATUSES[app.status ?? 'aktif']?.label ?? (app.status ?? 'Aktif')
    const sourceLabel = app.sourceType === 'official' ? 'Resmi' : 'Öğrenci Yapımı'
    const platformText = (app.platforms ?? ['web'])
      .map(p => PLATFORM_LABELS[p]?.label ?? p)
      .join(', ')

    lines.push(`## ${app.name}`, '')
    lines.push(app.description)
    lines.push(`- Geliştirici: ${app.developer}`)
    lines.push(`- Tür / Durum: ${sourceLabel} · ${statusLabel}`)
    lines.push(`- Platformlar: ${platformText}`)
    if (app.url)
      lines.push(`- Bağlantı: ${app.url}`)
    if (app.repoUrl)
      lines.push(`- Depo: ${app.repoUrl}`)
    lines.push('')
  }

  return lines.join('\n')
}

export function formatKatkiPlainText(siteUrl?: string, githubRepo?: string): string {
  const baseUrl = normalizeBaseUrl(siteUrl)
  const repo = githubRepo?.trim() || DEFAULT_GITHUB_REPO

  return [
    '# Gazi Rehber — Katkı ve Hata Bildirimi',
    '',
    '> Eksik bilgi, hatalı rehber adımı, kırık bağlantı veya öğrenci aracı önerisi paylaşmak için.',
    '',
    `- Web Formu: ${baseUrl}/katki`,
    `- API Ucu: POST ${baseUrl}/api/report (JSON: type, topic, description, contact?)`,
    `- GitHub Deposu: https://github.com/${repo}`,
    `- GitHub Issue Aç: https://github.com/${repo}/issues/new`,
    '',
  ].join('\n')
}

export interface LlmsFullParams {
  siteUrl?: string
  githubRepo?: string
  guides: PlainTextGuide[]
  clubs: PlainTextClub[]
  links: PlainTextLink[]
  apps: PlainTextApp[]
}

/**
 * Renders the complete single-file Markdown dump for /llms-full.txt covering all four collections.
 */
export function formatLlmsFullTxt(params: LlmsFullParams): string {
  const baseUrl = normalizeBaseUrl(params.siteUrl)
  const repo = params.githubRepo?.trim() || DEFAULT_GITHUB_REPO
  const guides = params.guides ?? []
  const clubs = [...(params.clubs ?? [])].sort((a, b) => a.name.localeCompare(b.name, 'tr'))
  const links = [...(params.links ?? [])].sort((a, b) => {
    const diff = (a.order ?? 999) - (b.order ?? 999)
    return diff !== 0 ? diff : a.title.localeCompare(b.title, 'tr')
  })
  const apps = [...(params.apps ?? [])].sort((a, b) => a.name.localeCompare(b.name, 'tr'))

  const lines: string[] = [
    '# Gazi Rehber — Tam İçerik Dökümü (llms-full.txt)',
    '',
    '> Gazi Üniversitesi öğrencileri için akademik bürokrasi, kampüs yaşamı, öğrenci toplulukları, merkezi üniversite bağlantıları ve açık kaynaklı öğrenci araçlarının tek dosyada tam Markdown dökümü.',
    '',
    `- Site: ${baseUrl}`,
    `- Özet Dizin: ${baseUrl}/llms.txt`,
    `- Kaynak Depo: https://github.com/${repo}`,
    `- Kapsam: ${guides.length} rehber, ${clubs.length} topluluk, ${links.length} resmi bağlantı, ${apps.length} uygulama ve fikir`,
    '',
    '---',
    '',
    '## Rehberler',
    '',
  ]

  if (guides.length === 0) {
    lines.push('Henüz yayınlanmış rehber yazısı bulunmuyor.', '')
  }
  else {
    const grouped = new Map<string, PlainTextGuide[]>()
    for (const guide of guides) {
      const list = grouped.get(guide.category) ?? []
      list.push(guide)
      grouped.set(guide.category, list)
    }

    const categories: string[] = [...REHBER_CATEGORY_ORDER]
    for (const extra of grouped.keys()) {
      if (!categories.includes(extra)) {
        categories.push(extra)
      }
    }

    for (const category of categories) {
      const items = grouped.get(category)
      if (!items || items.length === 0) {
        continue
      }

      const categoryLabel = REHBER_CATEGORIES[category as RehberCategory]?.label ?? category
      lines.push(`### ${categoryLabel}`, '')

      const sorted = [...items].sort((a, b) => a.title.localeCompare(b.title, 'tr'))
      for (const guide of sorted) {
        const canonicalPath = normalizePathname(guide.path)
        const url = `${baseUrl}${canonicalPath}`
        lines.push(`#### ${guide.title.trim()}`, '')
        lines.push(`> ${guide.description.trim()}`, '')
        lines.push(`- URL: ${url}`)
        lines.push(`- Markdown: ${url}.md`)
        if (guide.officialUrl?.trim()) {
          lines.push(`- Resmi Kaynak: ${guide.officialUrl.trim()}`)
        }
        if (guide.updatedAt?.trim()) {
          lines.push(`- Son Güncelleme: ${guide.updatedAt.trim()}`)
        }
        if (guide.tags && guide.tags.length > 0) {
          lines.push(`- Etiketler: ${guide.tags.join(', ')}`)
        }

        const bodyMarkdown = minimarkToMarkdown(guide.body)
        if (bodyMarkdown) {
          lines.push('', bodyMarkdown)
        }
        lines.push('')
      }
    }
  }

  lines.push('---', '', '## Öğrenci Toplulukları', '')
  if (clubs.length === 0) {
    lines.push('Henüz kayıtlı topluluk bulunmuyor.', '')
  }
  else {
    for (const club of clubs) {
      const slug = extractClubSlug(club)
      const status = club.isActive === false ? 'Pasif' : 'Aktif'
      lines.push(`### ${club.name}`, '')
      lines.push(`> ${club.description}`, '')
      lines.push(`- URL: ${baseUrl}/topluluklar/${slug}`)
      lines.push(`- Markdown: ${baseUrl}/topluluklar/${slug}.md`)
      lines.push(`- Kategori: ${club.category}`)
      lines.push(`- Durum: ${status}`)
      if (club.campus)
        lines.push(`- Kampüs: ${club.campus}`)
      if (club.meetingSchedule)
        lines.push(`- Toplantı Zamanı: ${club.meetingSchedule}`)
      if (club.memberCount)
        lines.push(`- Üye Sayısı: ${club.memberCount}`)
      if (club.verifiedTerm)
        lines.push(`- Doğrulama Dönemi: ${club.verifiedTerm}`)
      if (club.verifiedAt)
        lines.push(`- Son Doğrulama: ${club.verifiedAt}`)
      if (club.tags && club.tags.length > 0)
        lines.push(`- İlgi Alanları: ${club.tags.join(', ')}`)
      if (club.about?.trim()) {
        lines.push('', club.about.trim())
      }
      if (club.events && club.events.length > 0) {
        lines.push('', 'Etkinlikler:')
        for (const ev of club.events) {
          lines.push(`- ${ev.date} — ${ev.title} (${ev.location})${ev.status ? ` [${ev.status}]` : ''}`)
        }
      }
      if (club.links) {
        const entries = Object.entries(club.links).filter(([, v]) => Boolean(v))
        if (entries.length > 0) {
          lines.push('', 'Bağlantılar:')
          for (const [key, value] of entries) {
            lines.push(`- ${key}: ${value}`)
          }
        }
      }
      lines.push('')
    }
  }

  lines.push('---', '', '## Resmi Bağlantılar', '')
  if (links.length === 0) {
    lines.push('Henüz kayıtlı bağlantı bulunmuyor.', '')
  }
  else {
    for (const cat of BAGLANTI_CATEGORY_ORDER) {
      const items = links.filter(l => l.category === cat)
      if (items.length === 0)
        continue
      lines.push(`### ${BAGLANTI_CATEGORIES[cat].label}`, '')
      for (const item of items) {
        lines.push(`- [${item.title}](${item.url}): ${item.description}`)
      }
      lines.push('')
    }
  }

  lines.push('---', '', '## Uygulamalar ve Öğrenci Araçları', '')
  if (apps.length === 0) {
    lines.push('Henüz kayıtlı uygulama bulunmuyor.', '')
  }
  else {
    for (const app of apps) {
      const statusLabel = UYGULAMA_STATUSES[app.status ?? 'aktif']?.label ?? (app.status ?? 'Aktif')
      const sourceLabel = app.sourceType === 'official' ? 'Resmi' : 'Öğrenci Yapımı'
      const platformText = (app.platforms ?? ['web'])
        .map(p => PLATFORM_LABELS[p]?.label ?? p)
        .join(', ')

      lines.push(`### ${app.name}`, '')
      lines.push(app.description)
      lines.push(`- Geliştirici: ${app.developer}`)
      lines.push(`- Tür / Durum: ${sourceLabel} · ${statusLabel}`)
      lines.push(`- Platformlar: ${platformText}`)
      if (app.url)
        lines.push(`- Bağlantı: ${app.url}`)
      if (app.repoUrl)
        lines.push(`- Depo: ${app.repoUrl}`)
      lines.push('')
    }
  }

  lines.push(
    '---',
    '',
    '## Katkı ve Hata Bildirimi',
    '',
    `- Web Formu: ${baseUrl}/katki`,
    `- Markdown: ${baseUrl}/katki.md`,
    `- API Ucu: POST ${baseUrl}/api/report (JSON: type, topic, description, contact?)`,
    `- GitHub Deposu: https://github.com/${repo}`,
    '',
  )

  return lines.join('\n')
}
