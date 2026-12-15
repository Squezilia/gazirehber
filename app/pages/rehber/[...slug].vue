<script setup lang="ts">
import type { RehberCollectionItem } from '@nuxt/content'
import {
  IconCalendar,
  IconChevronRight,
  IconExternalLink,
  IconTag,
} from '@tabler/icons-vue'
import type { RehberCardItem } from '~/components/rehber/RehberCard.vue'
import RehberFeedbackBar from '~/components/rehber/RehberFeedbackBar.vue'
import RehberSidebar from '~/components/rehber/RehberSidebar.vue'
import RehberToc, { type RehberTocLink } from '~/components/rehber/RehberToc.vue'
import { REHBER_CATEGORIES } from '~~/shared/constants/categories'

const route = useRoute()
const normalizedPath = computed(() => route.path.replace(/\/+$/, ''))
const slugParam = computed(() => normalizedPath.value.replace(/^\/rehber\/?/, ''))

const { data: page, status, error } = await useFetch<RehberCollectionItem>(
  () => `/api/content/rehber/${slugParam.value}`,
  {
    key: () => `rehber-page:${normalizedPath.value}`,
    getCachedData: getCachedPayload,
  },
)

if (error.value || !page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Not Found',
    message: 'Rehber bulunamadı',
    fatal: true,
  })
}

watch([page, status, error], ([nextPage, nextStatus, nextError]) => {
  if (nextError || (nextStatus === 'success' && !nextPage)) {
    showError(createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Rehber bulunamadı',
      fatal: true,
    }))
  }
})

const { data: sidebarGuides } = await useFetch<RehberCardItem[]>('/api/content/rehber', {
  key: 'rehber-list',
  getCachedData: getCachedPayload,
})

const TURKISH_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
] as const

const formattedUpdatedAt = computed(() => {
  const raw = page.value?.updatedAt?.trim()
  if (!raw)
    return null

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw)
  if (!match)
    return raw

  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  const day = Number(match[3])
  const monthName = TURKISH_MONTHS[monthIndex]

  if (!monthName || Number.isNaN(day) || Number.isNaN(year))
    return raw

  return `${day} ${monthName} ${year}`
})

const categoryMeta = computed(() => {
  if (!page.value)
    return null
  return REHBER_CATEGORIES[page.value.category] ?? null
})

const tocLinks = computed<RehberTocLink[]>(() => {
  const toc = page.value?.body?.toc
  if (!toc || !Array.isArray(toc.links))
    return []
  return toc.links as RehberTocLink[]
})

const officialDomain = computed(() => {
  const url = page.value?.officialUrl
  if (!url)
    return null
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  }
  catch {
    return null
  }
})

useSeoMeta({
  title: () => (page.value ? `${page.value.title} — Gazi Rehber` : 'Rehber — Gazi Rehber'),
  description: () => page.value?.description ?? '',
  ogTitle: () => (page.value ? `${page.value.title} — Gazi Rehber` : 'Gazi Rehber'),
  ogDescription: () => page.value?.description ?? '',
})
</script>

<template>
  <div
    v-if="page"
    class="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:py-10"
  >
    <div class="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[240px_minmax(0,1fr)_220px] xl:gap-10">
      <!-- Left Sidebar (Mobile Trigger + Desktop Rail) -->
      <RehberSidebar
        :guides="sidebarGuides ?? []"
        :current-path="normalizedPath"
        :current-category="page.category"
      />

      <!-- Main Wiki Article -->
      <article class="min-w-0">
        <!-- Breadcrumb -->
        <nav
          aria-label="Sayfa konumu"
          class="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-text-muted"
        >
          <NuxtLink
            to="/rehber"
            class="font-medium transition-colors hover:text-brand-primary"
          >
            Rehberler
          </NuxtLink>
          <IconChevronRight class="size-3.5 shrink-0 text-text-subtle" :stroke="2" aria-hidden="true" />
          <NuxtLink
            :to="`/rehber?category=${page.category}`"
            class="font-medium transition-colors hover:text-brand-primary"
          >
            {{ categoryMeta?.label ?? page.category }}
          </NuxtLink>
          <IconChevronRight class="size-3.5 shrink-0 text-text-subtle" :stroke="2" aria-hidden="true" />
          <span class="truncate font-medium text-text-primary" aria-current="page">
            {{ page.title }}
          </span>
        </nav>

        <!-- Article Header -->
        <header class="border-b border-border-default pb-6">
          <div class="flex flex-wrap items-center gap-2.5">
            <SharedCategoryBadge
              :category="page.category"
              collection="rehber"
              size="md"
              dot
            />

            <span
              v-if="formattedUpdatedAt"
              class="inline-flex items-center gap-1.5 text-xs text-text-muted"
            >
              <IconCalendar class="size-3.5 text-text-subtle" :stroke="1.9" aria-hidden="true" />
              <span>Son güncelleme:</span>
              <time :datetime="page.updatedAt" class="font-medium text-text-secondary">
                {{ formattedUpdatedAt }}
              </time>
            </span>
          </div>

          <h1 class="mt-4 font-heading text-2xl font-extrabold tracking-tight text-brand-primary-deep dark:text-text-primary sm:text-3xl lg:text-4xl">
            {{ page.title }}
          </h1>

          <p class="mt-3 text-base leading-relaxed text-text-secondary">
            {{ page.description }}
          </p>

          <!-- Tags -->
          <div
            v-if="page.tags && page.tags.length > 0"
            class="mt-4 flex flex-wrap items-center gap-1.5"
          >
            <IconTag class="mr-0.5 size-3.5 text-text-subtle" :stroke="1.9" aria-hidden="true" />
            <span
              v-for="tag in page.tags"
              :key="tag"
              class="inline-flex items-center rounded-md border border-border-default bg-bg-subtle px-2 py-0.5 text-xs font-medium text-text-muted"
            >
              #{{ tag }}
            </span>
          </div>

          <!-- Prominent Official Source CTA -->
          <div v-if="page.officialUrl" class="mt-5">
            <a
              :href="page.officialUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
            >
              <span>Resmi Kaynağa Git</span>
              <span
                v-if="officialDomain"
                class="hidden rounded-md bg-white/15 px-2 py-0.5 font-mono text-[11px] font-medium text-brand-sky sm:inline"
              >
                {{ officialDomain }}
              </span>
              <IconExternalLink class="size-4 shrink-0" :stroke="2" aria-hidden="true" />
            </a>
          </div>
        </header>

        <!-- Mobile / Tablet Collapsible TOC -->
        <div class="mt-6">
          <RehberToc
            variant="mobile"
            :links="tocLinks"
          />
        </div>

        <!-- Markdown Body -->
        <div class="mt-6">
          <ContentRenderer
            :value="page"
            class="prose max-w-none"
          />
        </div>

        <!-- Bottom 2-Row Feedback & Action Bar -->
        <RehberFeedbackBar
          :path="page.path"
          :title="page.title"
          :official-url="page.officialUrl"
        />
      </article>

      <!-- Desktop Sticky Right TOC -->
      <RehberToc
        variant="desktop"
        :links="tocLinks"
      />
    </div>
  </div>
</template>
