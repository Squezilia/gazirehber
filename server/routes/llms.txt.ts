import { queryCollection } from '@nuxt/content/server'
import { formatLlmsTxt } from '../utils/github'

export default defineEventHandler(async (event) => {
  const [guides, clubs, links, apps] = await Promise.all([
    queryCollection(event, 'rehber')
      .select('path', 'title', 'description', 'category', 'officialUrl')
      .all(),
    queryCollection(event, 'topluluklar').count(),
    queryCollection(event, 'baglantilar').count(),
    queryCollection(event, 'uygulamalar').count(),
  ])

  const config = useRuntimeConfig(event)
  const siteUrl = typeof config.public.siteUrl === 'string' && config.public.siteUrl.trim()
    ? config.public.siteUrl.trim()
    : 'https://gazirehber.wiki'

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300')

  return formatLlmsTxt({
    siteUrl,
    guides,
    counts: {
      clubs,
      links,
      apps,
    },
  })
})
