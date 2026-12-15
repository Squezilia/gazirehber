import { queryCollection } from '@nuxt/content/server'
import { extractClubSlug } from '../utils/content'
import { formatLlmsTxt } from '../utils/github'
import {
  formatAppsPlainText,
  formatClubDetailPlainText,
  formatClubsIndexPlainText,
  formatGuidePlainText,
  formatGuidesIndexPlainText,
  formatKatkiPlainText,
  formatLinksPlainText,
  normalizePathname,
  prefersPlainText,
  shouldNegotiatePath,
  type PlainTextApp,
  type PlainTextClub,
  type PlainTextGuide,
  type PlainTextLink,
} from '../utils/plainText'

export default defineEventHandler(async (event) => {
  const method = event.method.toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    return
  }

  const reqUrl = getRequestURL(event)
  const pathname = normalizePathname(reqUrl.pathname)

  if (!shouldNegotiatePath(pathname)) {
    return
  }

  // Always signal content negotiation so CDNs (e.g. Cloudflare) separate HTML and text/plain caches
  appendResponseHeader(event, 'Vary', 'Accept')

  const acceptHeader = getHeader(event, 'accept')
  if (!prefersPlainText(acceptHeader)) {
    return
  }

  const config = useRuntimeConfig(event)
  const siteUrl = typeof config.public.siteUrl === 'string' && config.public.siteUrl.trim()
    ? config.public.siteUrl.trim()
    : 'https://gazirehber.wiki'
  const githubRepo = typeof config.public.githubRepo === 'string' && config.public.githubRepo.trim()
    ? config.public.githubRepo.trim()
    : 'Squezilia/gazirehber'

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300')

  if (pathname === '/') {
    const [guides, clubs, links, apps] = await Promise.all([
      queryCollection(event, 'rehber')
        .select('path', 'title', 'description', 'category', 'officialUrl')
        .all(),
      queryCollection(event, 'topluluklar').count(),
      queryCollection(event, 'baglantilar').count(),
      queryCollection(event, 'uygulamalar').count(),
    ])

    return formatLlmsTxt({
      siteUrl,
      guides,
      counts: { clubs, links, apps },
    })
  }

  if (pathname === '/rehber') {
    const guides = await queryCollection(event, 'rehber')
      .select('path', 'title', 'description', 'category', 'officialUrl')
      .all()
    const categoryParam = reqUrl.searchParams.get('category') ?? undefined
    return formatGuidesIndexPlainText(guides, siteUrl, categoryParam)
  }

  if (pathname.startsWith('/rehber/')) {
    const guide = await queryCollection(event, 'rehber').path(pathname).first()
    if (!guide) {
      setResponseStatus(event, 404, 'Not Found')
      return `404 Not Found\n\nAranan rehber bulunamadı: ${pathname}\nTüm rehberler için: ${siteUrl}/llms.txt\n`
    }
    return formatGuidePlainText(guide as unknown as PlainTextGuide, siteUrl)
  }

  if (pathname === '/topluluklar') {
    const clubs = await queryCollection(event, 'topluluklar').all()
    return formatClubsIndexPlainText(clubs as unknown as PlainTextClub[], siteUrl)
  }

  if (pathname.startsWith('/topluluklar/')) {
    const slug = pathname.slice('/topluluklar/'.length)
    const clubs = await queryCollection(event, 'topluluklar').all()
    const match = (clubs as unknown as PlainTextClub[]).find(c => extractClubSlug(c) === slug)
    if (!match) {
      setResponseStatus(event, 404, 'Not Found')
      return `404 Not Found\n\nAranan topluluk bulunamadı: ${pathname}\nTüm topluluklar için: ${siteUrl}/topluluklar\n`
    }
    return formatClubDetailPlainText(match, slug, siteUrl)
  }

  if (pathname === '/baglantilar') {
    const links = await queryCollection(event, 'baglantilar').all()
    return formatLinksPlainText(links as unknown as PlainTextLink[], siteUrl)
  }

  if (pathname === '/uygulamalar') {
    const apps = await queryCollection(event, 'uygulamalar').all()
    return formatAppsPlainText(apps as unknown as PlainTextApp[], siteUrl)
  }

  if (pathname === '/katki') {
    return formatKatkiPlainText(siteUrl, githubRepo)
  }

  setResponseStatus(event, 404, 'Not Found')
  return `404 Not Found\n\nSayfa bulunamadı: ${pathname}\nDizin için: ${siteUrl}/llms.txt\n`
})
