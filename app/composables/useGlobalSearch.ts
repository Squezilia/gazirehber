import type Fuse from 'fuse.js'
import type { RehberCategory } from '~~/shared/constants/categories'

interface RawSearchSection {
  id: string
  title: string
  titles: string[]
  level: number
  content: string
  category?: RehberCategory
}

export interface GlobalSearchItem {
  id: string
  title: string
  titles: string[]
  level: number
  content: string
  category?: RehberCategory
  normalizedTitle: string
  normalizedParent: string
  normalizedContent: string
}

export function normalizeTurkish(input: string): string {
  return input
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

let cachedItems: GlobalSearchItem[] = []
let fuseInstance: Fuse<GlobalSearchItem> | null = null
let loadPromise: Promise<void> | null = null

export function useGlobalSearch() {
  const isOpen = useState<boolean>('gazi-search-open', () => false)
  const query = useState<string>('gazi-search-query', () => '')
  const isLoading = useState<boolean>('gazi-search-loading', () => false)
  const loadError = useState<string | null>('gazi-search-error', () => null)
  const indexVersion = useState<number>('gazi-search-index-version', () => 0)

  async function ensureIndex(force = false): Promise<void> {
    if (!import.meta.client)
      return

    if (!force && fuseInstance && cachedItems.length >= 0 && indexVersion.value > 0)
      return

    if (loadPromise)
      return loadPromise

    isLoading.value = true
    loadError.value = null

    loadPromise = (async () => {
      try {
        const [sections, fuseModule] = await Promise.all([
          $fetch<RawSearchSection[]>('/api/content/search'),
          import('fuse.js'),
        ])

        const FuseConstructor = fuseModule.default

        cachedItems = sections.map(section => ({
          id: section.id,
          title: section.title,
          titles: section.titles,
          level: section.level,
          content: section.content,
          category: section.category as RehberCategory | undefined,
          normalizedTitle: normalizeTurkish(section.title),
          normalizedParent: normalizeTurkish(section.titles.join(' ')),
          normalizedContent: normalizeTurkish(section.content),
        }))

        fuseInstance = new FuseConstructor(cachedItems, {
          keys: [
            { name: 'normalizedTitle', weight: 0.5 },
            { name: 'normalizedParent', weight: 0.25 },
            { name: 'normalizedContent', weight: 0.25 },
          ],
          threshold: 0.35,
          ignoreLocation: true,
          minMatchCharLength: 2,
        })

        indexVersion.value += 1
      }
      catch {
        loadError.value = 'Arama dizini yüklenemedi. Lütfen tekrar deneyin.'
      }
      finally {
        isLoading.value = false
        loadPromise = null
      }
    })()

    return loadPromise
  }

  const featuredGuides = computed<GlobalSearchItem[]>(() => {
    void indexVersion.value
    return cachedItems.filter(item => item.level === 1).slice(0, 6)
  })

  const results = computed<GlobalSearchItem[]>(() => {
    void indexVersion.value
    const normalized = normalizeTurkish(query.value)

    if (!normalized)
      return featuredGuides.value

    if (normalized.length < 2) {
      return cachedItems
        .filter(
          item =>
            item.normalizedTitle.includes(normalized)
            || item.normalizedParent.includes(normalized),
        )
        .slice(0, 10)
    }

    if (!fuseInstance)
      return []

    return fuseInstance.search(normalized, { limit: 12 }).map(hit => hit.item)
  })

  function open(initialQuery?: string) {
    if (typeof initialQuery === 'string')
      query.value = initialQuery
    isOpen.value = true
    void ensureIndex()
  }

  function close() {
    isOpen.value = false
  }

  function toggle() {
    if (isOpen.value)
      close()
    else
      open()
  }

  function setQuery(value: string) {
    query.value = value
  }

  function clearQuery() {
    query.value = ''
  }

  return {
    isOpen,
    query,
    isLoading,
    loadError,
    results,
    featuredGuides,
    open,
    close,
    toggle,
    setQuery,
    clearQuery,
    ensureIndex,
  }
}
