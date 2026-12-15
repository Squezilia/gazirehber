<script setup lang="ts">
import type { UygulamalarCollectionItem } from '@nuxt/content'
import { IconApps, IconBulb, IconPlus, IconRocket } from '@tabler/icons-vue'
import {
  UYGULAMA_FILTERS,
  type UygulamaFilter,
  type UygulamaPlatform,
  type UygulamaStatus,
} from '~~/shared/constants/categories'
import AppCard from '~/components/uygulamalar/AppCard.vue'

useSeoMeta({
  title: 'Uygulamalar & Öğrenci Araçları — Gazi Rehber',
  description: 'Gazi Üniversitesi öğrencilerinin geliştirdiği açık kaynak araçlar, resmi üniversite uygulamaları ve katkıcı arayan öğrenci proje fikirleri.',
})

const FILTER_KEYS: UygulamaFilter[] = [
  'all',
  'student-oss',
  'official',
  'web',
  'mobile-bot',
]

const MOBILE_BOT_PLATFORMS = new Set<UygulamaPlatform>([
  'ios',
  'android',
  'telegram',
  'rss',
  'email',
])

const STATUS_ORDER: Record<UygulamaStatus, number> = {
  aktif: 0,
  gelistiriliyor: 1,
  fikir: 2,
}

const route = useRoute()

function resolveInitialFilter(raw: unknown): UygulamaFilter {
  if (typeof raw !== 'string')
    return 'all'
  if (raw === 'mobile-bots')
    return 'mobile-bot'
  if ((FILTER_KEYS as string[]).includes(raw))
    return raw as UygulamaFilter
  return 'all'
}

const activeFilter = ref<UygulamaFilter>(resolveInitialFilter(route.query.filter))

watch(
  () => route.query.filter,
  (next) => {
    activeFilter.value = resolveInitialFilter(next)
  },
)

const { data: rawApps } = await useAsyncData('uygulamalar', () =>
  queryCollection('uygulamalar').all(),
)

const apps = computed<UygulamalarCollectionItem[]>(() => {
  const list = rawApps.value ?? []
  return [...list].sort((a, b) => {
    const statusDiff = STATUS_ORDER[a.status ?? 'aktif'] - STATUS_ORDER[b.status ?? 'aktif']
    if (statusDiff !== 0)
      return statusDiff
    return a.name.localeCompare(b.name, 'tr')
  })
})

function matchesFilter(app: UygulamalarCollectionItem, filter: UygulamaFilter): boolean {
  const platforms: UygulamaPlatform[] = app.platforms && app.platforms.length > 0 ? app.platforms : ['web']
  switch (filter) {
    case 'all':
      return true
    case 'student-oss':
      return app.sourceType === 'student-oss'
    case 'official':
      return app.sourceType === 'official'
    case 'web':
      return platforms.includes('web')
    case 'mobile-bot':
      return platforms.some(platform => MOBILE_BOT_PLATFORMS.has(platform))
  }
}

const filterCounts = computed<Record<UygulamaFilter, number>>(() => {
  const counts: Record<UygulamaFilter, number> = {
    all: apps.value.length,
    'student-oss': 0,
    official: 0,
    web: 0,
    'mobile-bot': 0,
  }

  for (const app of apps.value) {
    if (matchesFilter(app, 'student-oss'))
      counts['student-oss'] += 1
    if (matchesFilter(app, 'official'))
      counts.official += 1
    if (matchesFilter(app, 'web'))
      counts.web += 1
    if (matchesFilter(app, 'mobile-bot'))
      counts['mobile-bot'] += 1
  }

  return counts
})

const filteredApps = computed<UygulamalarCollectionItem[]>(() => {
  return apps.value.filter(app => matchesFilter(app, activeFilter.value))
})

function resetFilter() {
  activeFilter.value = 'all'
}
</script>

<template>
  <div class="pb-16">
    <!-- Page Header -->
    <section class="border-b border-border-default bg-gradient-to-b from-brand-sky-subtle/70 to-white">
      <div class="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-12">
        <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div class="max-w-2xl">
            <div class="inline-flex items-center gap-1.5 rounded-full border border-brand-sky bg-brand-sky-soft px-3 py-1 text-xs font-semibold text-brand-primary">
              <IconRocket class="size-3.5 text-brand-teal" :stroke="2" aria-hidden="true" />
              <span>Öğrenci Araçları & Fikir Vitrini</span>
            </div>

            <h1 class="mt-3.5 text-2xl font-bold tracking-tight text-brand-primary sm:text-3xl">
              Uygulamalar & Öğrenci Araçları
            </h1>

            <p class="mt-2.5 text-sm leading-relaxed text-text-body sm:text-base">
              Gazi öğrencilerinin günlük kampüs hayatını kolaylaştıran resmi uygulamalar, kullanıma hazır açık kaynak araçlar ve ekip arkadaşı arayan öğrenci proje fikirleri tek vitrinde.
            </p>
          </div>

          <div class="shrink-0">
            <NuxtLink
              to="/katki?type=app-suggestion"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
            >
              <IconPlus class="size-4" :stroke="2.2" aria-hidden="true" />
              <span>Uygulamanı / Fikrini Gönder</span>
            </NuxtLink>
          </div>
        </div>

        <!-- Filter Chips -->
        <div
          role="group"
          aria-label="Uygulama filtreleri"
          class="mt-7 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          <SharedFilterChip
            v-for="key in FILTER_KEYS"
            :key="key"
            :label="UYGULAMA_FILTERS[key].label"
            :count="filterCounts[key]"
            :active="activeFilter === key"
            @click="activeFilter = key"
          />
        </div>
      </div>
    </section>

    <!-- Main Content -->
    <section class="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6">
      <!-- Empty collection -->
      <SharedEmptyState
        v-if="apps.length === 0"
        :icon="IconApps"
        title="Henüz kayıtlı uygulama bulunmuyor"
        description="Gazi öğrencilerinin işini kolaylaştıracak bir aracın veya birlikte geliştirilmesini istediğin bir proje fikrin varsa vitrine ekleyebilirsin."
        cta-label="Uygulamanı / Fikrini Gönder"
        cta-to="/katki?type=app-suggestion"
      />

      <!-- Empty filter result -->
      <SharedEmptyState
        v-else-if="filteredApps.length === 0"
        :icon="IconApps"
        title="Bu filtrede eşleşen uygulama yok"
        description="Seçtiğin kategoride henüz kayıtlı bir araç veya proje fikri bulunmuyor. Tüm listeye dönebilir ya da yeni bir öneri gönderebilirsin."
        show-reset
        reset-label="Tümünü Göster"
        cta-label="Uygulamanı / Fikrini Gönder"
        cta-to="/katki?type=app-suggestion"
        @reset="resetFilter"
      />

      <!-- App Cards Grid -->
      <div v-else class="space-y-8">
        <div class="flex items-center justify-between gap-4 text-xs text-text-muted">
          <p>
            <strong class="font-semibold text-text-primary">{{ filteredApps.length }}</strong>
            kayıt listeleniyor
            <span v-if="activeFilter !== 'all'">
              · {{ UYGULAMA_FILTERS[activeFilter].label }}
            </span>
          </p>
        </div>

        <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
          <AppCard
            v-for="app in filteredApps"
            :key="app.id"
            :app="app"
          />
        </div>

        <!-- Community Showcase Info Strip -->
        <div
          class="flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-sky bg-brand-sky-subtle p-5 sm:flex-row sm:items-center sm:p-6"
        >
          <div class="flex items-start gap-3.5">
            <div
              class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary"
              aria-hidden="true"
            >
              <IconBulb class="size-5" :stroke="1.9" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-brand-primary sm:text-base">
                Gazi öğrencileri için bir aracın veya proje fikrin mi var?
              </h2>
              <p class="mt-1 max-w-2xl text-xs leading-relaxed text-text-body sm:text-sm">
                Kendi açık kaynak projeni paylaşabilir veya henüz fikir aşamasındaki bir uygulamayı burada duyurup başka Gazi öğrencilerinin katkı sağlamasını kolaylaştırabilirsin.
              </p>
            </div>
          </div>

          <NuxtLink
            to="/katki?type=app-suggestion"
            class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-brand-primary/25 bg-white px-3.5 text-sm font-medium text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
          >
            <IconPlus class="size-4" :stroke="2" aria-hidden="true" />
            <span>Öneri Gönder</span>
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
