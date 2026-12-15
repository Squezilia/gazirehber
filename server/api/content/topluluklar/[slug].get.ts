import { queryCollection } from '@nuxt/content/server'
import {
  CONTENT_CACHE_CONTROL,
  findClubBySlug,
  normalizeClubSlug,
} from '../../../utils/content'

export default defineEventHandler(async (event) => {
  const slug = normalizeClubSlug(getRouterParam(event, 'slug'))
  if (!slug) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Topluluk bulunamadı',
    })
  }

  let club = await queryCollection(event, 'topluluklar')
    .where('stem', '=', `topluluklar/${slug}`)
    .first()

  if (!club) {
    const clubs = await queryCollection(event, 'topluluklar').all()
    club = findClubBySlug(clubs, slug) ?? null
  }

  if (!club) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Topluluk bulunamadı',
    })
  }

  setResponseHeader(event, 'Cache-Control', CONTENT_CACHE_CONTROL)
  return club
})
