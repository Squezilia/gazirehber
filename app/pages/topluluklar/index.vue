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

const { data: rawClubs } = await useAsyncData('topluluklar', () =>
  queryCollection('topluluklar').all(),
)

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
  <div class="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
    <!-- Page Header -->
    <header class="flex flex-col gap-5 border-b border-border-default pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div class="max-w-2xl">
        <div class="inline-flex items-center gap-2 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-medium text-brand-primary">
          <IconBuildingCommunity class="size-3.5" :stroke="2" aria-hidden="true" />
          <span>Topluluk Dizini</span>
        </div>
        <h1 class="mt-3 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Öğrenci Toplulukları
        </h1>
        <p class="mt-2 text-sm leading-relaxed text-text-body sm:text-base">
          Gazi Üniversitesi bünyesindeki teknoloji, kültür-sanat, spor ve kariyer topluluklarını inceleyin, resmi iletişim kanallarına doğrudan ulaşın.
        </p>
      </div>

      <NuxtLink
        to="/katki?type=info-suggestion&topic=Topluluk%20Ekleme"
        class="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
      >
        <IconPlus class="size-4" :stroke="2.2" aria-hidden="true" />
        <span>Topluluk Ekle / Güncelle</span>
      </NuxtLink>
    </header>

    <!-- Controls Bar -->
    <section
      v-if="allClubs.length > 0"
      aria-label="Topluluk filtreleme ve arama"
      class="mt-6 space-y-4 rounded-xl border border-border-default bg-bg-subtle/60 p-4"
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <!-- Search Input -->
        <div class="relative flex-1 sm:max-w-md">
          <IconSearch
            class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
            :stroke="2"
            aria-hidden="true"
          />
          <Input
            v-model="searchQuery"
            type="search"
            placeholder="Topluluk adı, ilgi alanı veya kampüs ara..."
            aria-label="Topluluklarda ara"
            class="bg-white pr-9 pl-9"
          />
          <button
            v-if="searchQuery"
            type="button"
            aria-label="Aramayı temizle"
            class="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-bg-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
            @click="searchQuery = ''"
          >
            <IconX class="size-3.5" :stroke="2" aria-hidden="true" />
          </button>
        </div>

        <!-- Active Only Switch -->
        <label
          for="only-active-switch"
          class="inline-flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border-default bg-white px-3.5 py-2 text-sm font-medium text-text-secondary select-none sm:justify-start"
        >
          <span>Sadece Aktif Topluluklar</span>
          <Switch
            id="only-active-switch"
            v-model="onlyActive"
            aria-label="Sadece Aktif Topluluklar"
          />
        </label>
      </div>

      <!-- Category Filter Chips -->
      <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Kategori filtresi">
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
    </section>

    <!-- Results Count -->
    <div
      v-if="allClubs.length > 0 && filteredClubs.length > 0"
      class="mt-6 flex items-center justify-between text-xs font-medium text-text-muted"
    >
      <span>{{ filteredClubs.length }} topluluk listeleniyor</span>
      <button
        v-if="hasActiveFilters"
        type="button"
        class="text-brand-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
        @click="resetFilters"
      >
        Filtreleri temizle
      </button>
    </div>

    <!-- Directory Grid -->
    <section v-if="filteredClubs.length > 0" class="mt-4">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ClubCard
          v-for="club in filteredClubs"
          :key="getClubSlug(club)"
          :club="club"
          :slug="getClubSlug(club)"
        />
      </div>
    </section>

    <!-- Empty State: 0 items in collection -->
    <section v-else-if="allClubs.length === 0" class="mt-8">
      <SharedEmptyState
        title="Henüz kayıtlı topluluk bulunmuyor"
        description="Öğrenci toplulukları dizini topluluk katkılarıyla büyümektedir. Kendi topluluğunuzu veya bildiğiniz bir topluluğu ekleyerek başlayabilirsiniz."
        :icon="IconBuildingCommunity"
        :show-reset="false"
        cta-label="Topluluk Öner"
        cta-to="/katki?type=info-suggestion&topic=Topluluk%20Ekleme"
      />
    </section>

    <!-- Empty State: 0 filter matches -->
    <section v-else class="mt-8">
      <SharedEmptyState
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
