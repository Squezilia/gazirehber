<script setup lang="ts">
import type { BaglantilarCollectionItem } from '@nuxt/content'
import type { Component } from 'vue'
import {
  IconApps,
  IconBell,
  IconBook,
  IconLifebuoy,
  IconLink,
  IconMapPin,
  IconPlus,
} from '@tabler/icons-vue'
import LinkCard from '~/components/baglantilar/LinkCard.vue'
import { BAGLANTI_CATEGORIES, type BaglantiCategory } from '~~/shared/constants/categories'

useSeoMeta({
  title: 'Bağlantılar · Merkezi Hizmet Geçidi · Gazi Rehber',
  description: 'Gazi Üniversitesi OBS, BYS, yemekhane, fakülte duyuruları ve bürokrasi birimlerine hızlı ve doğrulanmış erişim.',
  ogTitle: 'Bağlantılar · Merkezi Hizmet Geçidi · Gazi Rehber',
  ogDescription: 'Gazi Üniversitesi resmi portalları ve kampüs hizmetleri tek sayfada.',
})

const { data: rawLinks } = await useFetch<BaglantilarCollectionItem[]>('/api/content/baglantilar', {
  key: 'baglantilar',
  getCachedData: getCachedPayload,
})

const CATEGORY_ORDER: BaglantiCategory[] = ['akademik', 'kampus', 'fakulte', 'burokrasi']

const CATEGORY_ICONS: Record<BaglantiCategory, Component> = {
  akademik: IconBook,
  kampus: IconMapPin,
  fakulte: IconBell,
  burokrasi: IconLifebuoy,
}

type FilterValue = 'all' | BaglantiCategory
const selectedCategory = ref<FilterValue>('all')

const sortedLinks = computed<BaglantilarCollectionItem[]>(() => {
  const list = rawLinks.value ?? []
  return [...list].sort((a, b) => {
    const orderA = a.order ?? 999
    const orderB = b.order ?? 999
    if (orderA !== orderB)
      return orderA - orderB
    return a.title.localeCompare(b.title, 'tr')
  })
})

const categoryCounts = computed<Record<BaglantiCategory, number>>(() => {
  const counts: Record<BaglantiCategory, number> = {
    akademik: 0,
    kampus: 0,
    fakulte: 0,
    burokrasi: 0,
  }

  for (const item of sortedLinks.value) {
    if (item.category in counts)
      counts[item.category] += 1
  }

  return counts
})

const filterTabs = computed(() => [
  {
    key: 'all' as FilterValue,
    label: 'Tümü',
    count: sortedLinks.value.length,
    icon: IconApps,
  },
  ...CATEGORY_ORDER.map(category => ({
    key: category as FilterValue,
    label: BAGLANTI_CATEGORIES[category].label,
    count: categoryCounts.value[category],
    icon: CATEGORY_ICONS[category],
  })),
])

const groupedSections = computed(() => {
  const targetCategories = selectedCategory.value === 'all'
    ? CATEGORY_ORDER
    : [selectedCategory.value]

  return targetCategories
    .map((category) => {
      const items = sortedLinks.value.filter(item => item.category === category)
      return {
        category,
        meta: BAGLANTI_CATEGORIES[category],
        icon: CATEGORY_ICONS[category],
        items,
      }
    })
    .filter(section => section.items.length > 0)
})

function resetFilter() {
  selectedCategory.value = 'all'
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
              Bağlantılar · Merkezi Hizmet Geçidi
            </h1>

            <p class="mt-2.5 text-sm leading-relaxed text-text-body sm:text-base">
              Gazi Üniversitesi'nin farklı alt alan adlarına dağılmış resmi öğrenci sistemlerine, fakülte duyurularına ve kampüs hizmetlerine tek noktadan ulaşın.
            </p>
          </div>

          <NuxtLink
            to="/katki?type=broken-link"
            class="inline-flex h-10 w-fit shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
          >
            <IconPlus class="size-4" :stroke="2.2" aria-hidden="true" />
            <span>Kırık Link / Yeni Bağlantı Öner</span>
          </NuxtLink>
        </div>

        <!-- Category Filter Chips -->
        <div
          aria-label="Bağlantı kategorileri"
          class="mt-7 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="group"
        >
          <SharedFilterChip
            v-for="tab in filterTabs"
            :key="tab.key"
            :label="tab.label"
            :count="tab.count"
            :active="selectedCategory === tab.key"
            @click="selectedCategory = tab.key"
          >
            <template #icon>
              <component :is="tab.icon" class="size-3.5" :stroke="2" aria-hidden="true" />
            </template>
          </SharedFilterChip>
        </div>
      </div>
    </section>

    <!-- Main Content -->
    <section class="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-12">
      <!-- Grouped Link Sections -->
      <div v-if="groupedSections.length > 0" class="space-y-10">
        <section
          v-for="section in groupedSections"
          :key="section.category"
          :aria-labelledby="`section-${section.category}`"
        >
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <div class="flex items-center gap-2.5">
              <span
                class="inline-flex size-8 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary dark:text-brand-sky"
                aria-hidden="true"
              >
                <component :is="section.icon" class="size-4" :stroke="2" />
              </span>
              <div>
                <h2
                  :id="`section-${section.category}`"
                  class="text-lg font-semibold tracking-tight text-text-primary"
                >
                  {{ section.meta.label }}
                </h2>
                <p class="text-xs text-text-muted">
                  {{ section.meta.description }}
                </p>
              </div>
            </div>

            <SharedCategoryBadge
              :label="`${section.items.length} bağlantı`"
              :collection="'baglantilar'"
              :category="section.category"
              size="md"
            />
          </div>

          <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <LinkCard
              v-for="item in section.items"
              :key="item.id || item.url"
              :item="item"
            />
          </div>
        </section>
      </div>

      <!-- Empty State: 0 items in collection -->
      <SharedEmptyState
        v-else-if="sortedLinks.length === 0"
        title="Henüz kayıtlı bağlantı bulunmuyor"
        description="Resmi üniversite bağlantıları topluluk katkılarıyla eklenmektedir. Eklenmesini istediğiniz resmi bir portalı paylaşabilirsiniz."
        :icon="IconLink"
        :show-reset="false"
        cta-label="Yeni Bağlantı Öner"
        cta-to="/katki?type=broken-link"
      />

      <!-- Empty State: 0 matches in selected category -->
      <SharedEmptyState
        v-else
        title="Bu kategoride henüz bağlantı yok"
        description="Seçili kategori altında kayıtlı bir bağlantı bulunamadı. Tüm bağlantıları görüntüleyebilir veya yeni bir portal önerebilirsiniz."
        :icon="IconLink"
        :show-reset="selectedCategory !== 'all'"
        cta-label="Kırık Link / Yeni Bağlantı Öner"
        cta-to="/katki?type=broken-link"
        @reset="resetFilter"
      />
    </section>
  </div>
</template>
