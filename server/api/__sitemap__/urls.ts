import { queryCollection } from '@nuxt/content/server'
import { defineSitemapEventHandler } from '#sitemap/server'
import { buildDynamicSitemapEntries } from '../../utils/sitemap'

export default defineSitemapEventHandler(async (event) => {
  const [guides, clubs] = await Promise.all([
    queryCollection(event, 'rehber')
      .select('path', 'updatedAt')
      .all(),
    queryCollection(event, 'topluluklar')
      .select('id', 'stem', 'verifiedAt')
      .all(),
  ])

  return buildDynamicSitemapEntries({
    guides,
    clubs,
  })
})
