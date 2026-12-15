import { queryCollection } from '@nuxt/content/server'
import { CONTENT_CACHE_CONTROL } from '../../../utils/content'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', CONTENT_CACHE_CONTROL)

  return await queryCollection(event, 'rehber')
    .select('path', 'title', 'description', 'category', 'tags', 'updatedAt', 'officialUrl')
    .all()
})
