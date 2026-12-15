import { queryCollection } from '@nuxt/content/server'
import {
  formatLlmsFullTxt,
  type PlainTextApp,
  type PlainTextClub,
  type PlainTextGuide,
  type PlainTextLink,
} from '../utils/plainText'

export default defineEventHandler(async (event) => {
  const [guides, clubs, links, apps] = await Promise.all([
    queryCollection(event, 'rehber').all(),
    queryCollection(event, 'topluluklar').all(),
    queryCollection(event, 'baglantilar').all(),
    queryCollection(event, 'uygulamalar').all(),
  ])

  const config = useRuntimeConfig(event)
  const siteUrl = typeof config.public.siteUrl === 'string' && config.public.siteUrl.trim()
    ? config.public.siteUrl.trim()
    : 'https://gazirehber.wiki'
  const githubRepo = typeof config.public.githubRepo === 'string' && config.public.githubRepo.trim()
    ? config.public.githubRepo.trim()
    : 'Squezilia/gazirehber'

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300')
  setResponseHeader(event, 'X-Robots-Tag', 'noindex, follow')

  return formatLlmsFullTxt({
    siteUrl,
    githubRepo,
    guides: guides as unknown as PlainTextGuide[],
    clubs: clubs as unknown as PlainTextClub[],
    links: links as unknown as PlainTextLink[],
    apps: apps as unknown as PlainTextApp[],
  })
})
