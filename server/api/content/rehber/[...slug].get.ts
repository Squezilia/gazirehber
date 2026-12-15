import { queryCollection } from '@nuxt/content/server'
import { CONTENT_CACHE_CONTROL, normalizeRehberSlug } from '../../../utils/content'

export default defineEventHandler(async (event) => {
  const slug = normalizeRehberSlug(getRouterParam(event, 'slug'))
  if (!slug) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Rehber bulunamadı',
    })
  }

  const page = await queryCollection(event, 'rehber')
    .path(`/rehber/${slug}`)
    .first()

  if (!page) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Rehber bulunamadı',
    })
  }

  setResponseHeader(event, 'Cache-Control', CONTENT_CACHE_CONTROL)
  return page
})
