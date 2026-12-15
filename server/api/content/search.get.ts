import { queryCollectionSearchSections } from '@nuxt/content/server'
import { CONTENT_CACHE_CONTROL } from '../../utils/content'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', CONTENT_CACHE_CONTROL)

  return await queryCollectionSearchSections(event, 'rehber', {
    extraFields: ['category'],
  })
})
