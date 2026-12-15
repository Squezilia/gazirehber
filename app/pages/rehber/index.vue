<script setup lang="ts">
import {
  IconBook,
  IconPlus,
  IconSearch,
  IconSearchOff,
  IconX,
} from '@tabler/icons-vue'
import RehberCard from '~/components/rehber/RehberCard.vue'
import { normalizeTurkish } from '~/composables/useGlobalSearch'
import {
  REHBER_CATEGORIES,
  type RehberCategory,
} from '~~/shared/constants/categories'

type CategoryFilter = 'all' | RehberCategory

const CATEGORY_ORDER: RehberCategory[] = [
  'yeni-baslayanlar',
  'burokrasi',
  'kampus',
  'akademik',
]

const route = useRoute()
const router = useRouter()

function parseCategoryParam(value: unknown): CategoryFilter {
  const raw = Array.isArray(value) ? value[0] : value
  if (typeof raw === 'string' && raw in REHBER_CATEGORIES)
    return raw as RehberCategory
  return 'all'
}

const activeCategory = ref<CategoryFilter>(parseCategoryParam(route.query.category))
const searchQuery = ref('')

watch(
  () => route.query.category,
  (nextValue) => {
    const parsed = parseCategoryParam(nextValue)
    if (parsed !== activeCategory.value)
      activeCategory.value = parsed
  },
)

function selectCategory(category: CategoryFilter) {
  activeCategory.value = category
  const nextQuery = { ...route.query }
  if (category === 'all') {
    delete nextQuery.category
  }
  else {
    nextQuery.category = category
  }
  void router.replace({ query: nextQuery })
}

function resetFilters() {
  searchQuery.value = ''
  if (activeCategory.value !== 'all')
    selectCategory('all')
}

const { data: guides } = await useAsyncData('rehber-list', () =>
  queryCollection('rehber')
    .select('path', 'title', 'description', 'category', 'tags', 'updatedAt')
    .all(),
)

const allGuides = computed(() => guides.value ?? [])

const categoryCounts = computed<Record<CategoryFilter, number>>(() => {
  const counts: Record<CategoryFilter, number> = {
    all: allGuides.value.length,
    'yeni-baslayanlar': 0,
    burokrasi: 0,
    kampus: 0,
    akademik: 0,
  }

  for (const guide of allGuides.value) {
    if (guide.category in counts)
      counts[guide.category] += 1
  }

  return counts
})

const filteredGuides = computed(() => {
  const normalizedQuery = normalizeTurkish(searchQuery.value)

  return allGuides.value.filter((guide) => {
    if (activeCategory.value !== 'all' && guide.category !== activeCategory.value)
      return false

    if (!normalizedQuery)
      return true

    const categoryLabel = REHBER_CATEGORIES[guide.category]?.label ?? ''
    const haystack = normalizeTurkish(
      `${guide.title} ${guide.description} ${(guide.tags ?? []).join(' ')} ${categoryLabel}`,
    )

    return haystack.includes(normalizedQuery)
  })
})

const hasActiveFilters = computed(
  () => activeCategory.value !== 'all' || searchQuery.value.trim().length > 0,
)

const activeCategoryMeta = computed(() =>
  activeCategory.value === 'all' ? null : REHBER_CATEGORIES[activeCategory.value],
)

const suggestCtaTo = computed(() => {
  const trimmed = searchQuery.value.trim()
  if (!trimmed)
    return '/katki?type=info-suggestion'
  return `/katki?type=info-suggestion&topic=${encodeURIComponent(trimmed)}`
})

const categoryTabs = computed(() => [
  { key: 'all' as const, label: 'Tümü', count: categoryCounts.value.all },
  ...CATEGORY_ORDER.map(key => ({
    key,
    label: REHBER_CATEGORIES[key].label,
    count: categoryCounts.value[key],
  })),
])

useSeoMeta({
  title: () =>
    activeCategoryMeta.value
      ? `${activeCategoryMeta.value.label} Rehberleri — Gazi Rehber`
      : 'Rehberler — Gazi Rehber',
  description: () =>
    activeCategoryMeta.value
      ? `Gazi Üniversitesi ${activeCategoryMeta.value.label.toLowerCase()} rehberleri: ${activeCategoryMeta.value.description}`
      : 'Gazi Üniversitesi öğrencileri için yeni başlayanlar, bürokrasi, kampüs yaşamı ve akademik süreç rehberleri.',
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <section class="border-b border-border-default bg-gradient-to-b from-brand-primary-soft/75 to-white">
      <div class="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-12">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div class="max-w-2xl">
            <div class="inline-flex items-center gap-1.5 rounded-full border border-brand-sky bg-white px-3 py-1 text-xs font-semibold text-brand-primary">
              <IconBook class="size-3.5" :stroke="2" aria-hidden="true" />
              <span>Bilgi Bankası</span>
            </div>

            <h1 class="mt-3 font-heading text-3xl font-extrabold tracking-tight text-brand-primary-deep sm:text-4xl">
              {{ activeCategoryMeta ? `${activeCategoryMeta.label} Rehberleri` : 'Öğrenci Rehberleri' }}
            </h1>

            <p class="mt-2.5 text-sm leading-relaxed text-text-body sm:text-base">
              {{
                activeCategoryMeta
                  ? activeCategoryMeta.description
                  : 'Dilekçe süreçlerinden OBS/BYS kullanımına, kampüs ulaşımından akademik kurallara kadar adım adım rehberler.'
              }}
            </p>
          </div>

          <NuxtLink
            to="/katki?type=info-suggestion"
            class="inline-flex h-10 w-fit shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
          >
            <IconPlus class="size-4" :stroke="2.2" aria-hidden="true" />
            <span>Yeni Rehber Öner</span>
          </NuxtLink>
        </div>

        <!-- Inline Search + Category Tabs -->
        <div class="mt-7 flex flex-col gap-4">
          <div class="relative max-w-xl">
            <IconSearch
              class="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-text-subtle"
              :stroke="2"
              aria-hidden="true"
            />
            <input
              v-model="searchQuery"
              type="search"
              autocomplete="off"
              placeholder="Başlık, açıklama veya etiketlerde filtrele..."
              aria-label="Rehberlerde ara"
              class="h-11 w-full rounded-xl border border-border-strong bg-white pr-10 pl-10 text-sm text-text-primary placeholder:text-text-subtle shadow-xs transition-colors focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
            >
            <button
              v-if="searchQuery"
              type="button"
              aria-label="Aramayı temizle"
              class="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-muted hover:text-text-primary"
              @click="searchQuery = ''"
            >
              <IconX class="size-4" :stroke="2" />
            </button>
          </div>

          <div
            role="group"
            aria-label="Rehber kategori filtreleri"
            class="flex items-center gap-2 overflow-x-auto pb-1"
          >
            <SharedFilterChip
              v-for="tab in categoryTabs"
              :key="tab.key"
              :label="tab.label"
              :count="tab.count"
              :active="activeCategory === tab.key"
              @click="selectCategory(tab.key)"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Guides Grid -->
    <section class="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-12">
      <div
        v-if="allGuides.length > 0"
        class="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted"
      >
        <p>
          <span class="font-semibold text-text-primary">{{ filteredGuides.length }}</span>
          rehber gösteriliyor
          <span v-if="activeCategoryMeta"> · {{ activeCategoryMeta.label }}</span>
        </p>

        <button
          v-if="hasActiveFilters"
          type="button"
          class="font-medium text-brand-primary hover:underline"
          @click="resetFilters"
        >
          Filtreleri temizle
        </button>
      </div>

      <div
        v-if="filteredGuides.length > 0"
        class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        <RehberCard
          v-for="guide in filteredGuides"
          :key="guide.path"
          :guide="guide"
        />
      </div>

      <SharedEmptyState
        v-else-if="allGuides.length === 0"
        :icon="IconBook"
        title="Henüz rehber eklenmedi"
        description="Gazi Üniversitesi öğrencileri için henüz yayınlanmış bir rehber bulunmuyor. İlk rehberi önererek katkıda bulunabilirsiniz."
        cta-label="İlk Rehberi Öner"
        cta-to="/katki?type=info-suggestion"
      />

      <SharedEmptyState
        v-else
        :icon="IconSearchOff"
        title="Aramanızla eşleşen rehber bulunamadı"
        description="Seçtiğiniz kategori veya arama kelimesiyle eşleşen bir rehber yok. Filtreleri sıfırlayabilir veya bu konunun eklenmesini önerebilirsiniz."
        :show-reset="hasActiveFilters"
        reset-label="Filtreleri Sıfırla"
        cta-label="Bu Konuyu Öner"
        :cta-to="suggestCtaTo"
        @reset="resetFilters"
      />
    </section>
  </div>
</template>
