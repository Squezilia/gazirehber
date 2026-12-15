import type { NuxtApp } from '#app'

export function getCachedPayload<T>(key: string, nuxtApp: NuxtApp): T | undefined {
  return (nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]) as T | undefined
}
