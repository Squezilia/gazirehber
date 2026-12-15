<script setup lang="ts">
import type { TopluluklarCollectionItem } from '@nuxt/content'
import { IconBuildingCommunity, IconPlus, IconSearch, IconX } from '@tabler/icons-vue'
import ClubCard from '~/components/topluluklar/ClubCard.vue'
import { normalizeTurkish } from '~/composables/useGlobalSearch'

useSeoMeta({
  title: 'Öğrenci Toplulukları · Gazi Rehber',
  description: 'Gazi Üniversitesi öğrenci toplulukları dizini. Teknoloji, kültür-sanat, spor ve kariyer topluluklarını inceleyin, iletişim kanallarına ulaşın.',
  ogTitle: 'Öğrenci Toplulukları · Gazi Rehber',
  ogDescription: 'Gazi Üniversitesi bünyesindeki aktif ve geçmiş öğrenci topluluklarını keşfedin.',
})

const route = useRoute()

const { data: rawClubs } = await useFetch<TopluluklarCollectionItem[]>('/api/content/topluluklar', {
  key: 'topluluklar',
  getCachedData: getCachedPayload,
})

function getClubSlug(item: Pick<TopluluklarCollectionItem, 'stem' | 'id'>): string {
  const raw = item.stem || item.id || ''
  return raw.replace(/^topluluklar\//, '').replace(/\.ya?ml$/i, '').split('/').pop() || raw
}

const searchQuery = ref('')
const onlyActive = ref(false)
const initialCategory = typeof route.query.category === 'string' ? route.query.category : 'all'
const selectedCategory = ref<string>(initialCategory || 'all')

const allClubs = computed(() => {
  const list = rawClubs.value ?? []
  return [...list].sort((a, b) => {
    const activeA = a.isActive !== false ? 0 : 1
    const activeB = b.isActive !== false ? 0 : 1
    if (activeA !== activeB)
      return activeA - activeB
    return a.name.localeCompare(b.name, 'tr')
  })
})

const activeFilteredClubs = computed(() => {
  if (!onlyActive.value)
    return allClubs.value
  return allClubs.value.filter(club => club.isActive !== false)
})

const categories = computed(() => {
  const counts = new Map<string, number>()
  for (const club of activeFilteredClubs.value) {
    const cat = club.category.trim()
    if (!cat)
      continue
    counts.set(cat, (counts.get(cat) ?? 0) + 1)
  }

  return Array.from(counts.entries())
    .sort(([a], [b]) => a.localeCompare(b, 'tr'))
    .map(([name, count]) => ({ name, count }))
})

watch(categories, (nextCategories) => {
  if (
    selectedCategory.value !== 'all'
    && !nextCategories.some(cat => cat.name === selectedCategory.value)
  ) {
    selectedCategory.value = 'all'
  }
})

const filteredClubs = computed(() => {
  const q = normalizeTurkish(searchQuery.value)

  return activeFilteredClubs.value.filter((club) => {
    if (selectedCategory.value !== 'all' && club.category.trim() !== selectedCategory.value)
      return false

    if (!q)
      return true

    const haystack = normalizeTurkish([
      club.name,
      club.shortCode ?? '',
      club.category,
      club.description,
      club.campus ?? '',
      ...(club.tags ?? []),
    ].join(' '))

    return haystack.includes(q)
  })
})

const hasActiveFilters = computed(() =>
  selectedCategory.value !== 'all' || onlyActive.value || searchQuery.value.trim().length > 0,
)

function resetFilters() {
  searchQuery.value = ''
  selectedCategory.value = 'all'
  onlyActive.value = false
}
</script>

<template>
  <div>
    <!-- Page Header -->
    <section class="border-b border-border-default bg-gradient-to-b from-brand-primary-soft/75 to-bg-page">
      <div class="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-12">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div class="max-w-2xl">
            <h1 class="font-heading text-3xl font-extrabold tracking-tight text-brand-primary-deep dark:text-text-primary sm:text-4xl">
              Öğrenci Toplulukları
            </h1>

            <p class="mt-2.5 text-sm leading-relaxed text-text-body sm:text-base">
              Gazi Üniversitesi bünyesindeki teknoloji, kültür-sanat, spor ve kariyer topluluklarını inceleyin, resmi iletişim kanallarına doğrudan ulaşın.
            </p>
          </div>

          <NuxtLink
            to="/katki?type=info-suggestion&topic=Topluluk%20Ekleme"
            class="inline-flex h-10 w-fit shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
          >
            <IconPlus class="size-4" :stroke="2.2" aria-hidden="true" />
            <span>Topluluk Ekle / Güncelle</span>
          </NuxtLink>
        </div>

        <!-- Inline Search + Active Switch + Category Chips -->
        <div
          v-if="allClubs.length > 0"
          class="mt-7 flex flex-col gap-4"
        >
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div class="relative max-w-xl flex-1">
              <IconSearch
                class="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-text-subtle"
                :stroke="2"
                aria-hidden="true"
              />
              <input
                v-model="searchQuery"
                type="search"
                autocomplete="off"
                placeholder="Topluluk adı, ilgi alanı veya kampüs ara..."
                aria-label="Topluluklarda ara"
                class="h-11 w-full rounded-xl border border-border-strong bg-bg-card pr-10 pl-10 text-sm text-text-primary placeholder:text-text-subtle shadow-xs transition-colors focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              >
              <button
                v-if="searchQuery"
                type="button"
                aria-label="Aramayı temizle"
                class="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
                @click="searchQuery = ''"
              >
                <IconX class="size-4" :stroke="2" aria-hidden="true" />
              </button>
            </div>

            <label
              for="only-active-switch"
              class="inline-flex h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border-default bg-bg-card px-3.5 text-sm font-medium text-text-secondary select-none sm:justify-start"
            >
              <span>Sadece Aktif Topluluklar</span>
              <Switch
                id="only-active-switch"
                v-model="onlyActive"
                aria-label="Sadece Aktif Topluluklar"
              />
            </label>
          </div>

          <div
            class="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            role="group"
            aria-label="Kategori filtresi"
          >
            <SharedFilterChip
              label="Tümü"
              :count="activeFilteredClubs.length"
              :active="selectedCategory === 'all'"
              @click="selectedCategory = 'all'"
            />
            <SharedFilterChip
              v-for="cat in categories"
              :key="cat.name"
              :label="cat.name"
              :count="cat.count"
              :active="selectedCategory === cat.name"
              @click="selectedCategory = cat.name"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Directory Content -->
    <section class="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-12">
      <!-- Results Count -->
      <div
        v-if="allClubs.length > 0 && filteredClubs.length > 0"
        class="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted"
      >
        <p>
          <span class="font-semibold text-text-primary">{{ filteredClubs.length }}</span>
          topluluk listeleniyor
        </p>
        <button
          v-if="hasActiveFilters"
          type="button"
          class="font-medium text-brand-primary dark:text-brand-sky transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
          @click="resetFilters"
        >
          Filtreleri temizle
        </button>
      </div>

      <!-- Directory Grid -->
      <div
        v-if="filteredClubs.length > 0"
        class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <ClubCard
          v-for="club in filteredClubs"
          :key="getClubSlug(club)"
          :club="club"
          :slug="getClubSlug(club)"
        />
      </div>

      <!-- Empty State: 0 items in collection -->
      <SharedEmptyState
        v-else-if="allClubs.length === 0"
        title="Henüz kayıtlı topluluk bulunmuyor"
        description="Öğrenci toplulukları dizini topluluk katkılarıyla büyümektedir. Kendi topluluğunuzu veya bildiğiniz bir topluluğu ekleyerek başlayabilirsiniz."
        :icon="IconBuildingCommunity"
        :show-reset="false"
        cta-label="Topluluk Öner"
        cta-to="/katki?type=info-suggestion&topic=Topluluk%20Ekleme"
      />

      <!-- Empty State: 0 filter matches -->
      <SharedEmptyState
        v-else
        title="Eşleşen topluluk bulunamadı"
        description="Arama ifadenizi değiştirin veya aktif filtreleri sıfırlayarak tüm öğrenci topluluklarını görüntüleyin."
        :icon="IconSearch"
        :show-reset="hasActiveFilters"
        cta-label="Topluluk Ekle / Güncelle"
        cta-to="/katki?type=info-suggestion&topic=Topluluk%20Ekleme"
        @reset="resetFilters"
      />
    </section>
  </div>
</template>
