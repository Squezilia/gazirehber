<script setup lang="ts">
import {
  IconApps,
  IconArrowRight,
  IconArrowUpRight,
  IconBook,
  IconBrandGithub,
  IconBuilding,
  IconCompass,
  IconExternalLink,
  IconFileText,
  IconLink,
  IconMessagePlus,
  IconSearch,
  IconSparkles,
  IconUsers,
} from '@tabler/icons-vue'
import type { Component } from 'vue'
import RehberCard from '~/components/rehber/RehberCard.vue'

const runtimeConfig = useRuntimeConfig()
const { open: openSearch } = useGlobalSearch()

const githubRepo = computed(() => runtimeConfig.public.githubRepo || 'Squezilia/gazirehber')
const githubUrl = computed(() => `https://github.com/${githubRepo.value}`)
const siteUrl = computed(() => (runtimeConfig.public.siteUrl || 'https://gazirehber.wiki').replace(/\/+$/, ''))
const llmsDisplayUrl = computed(() => `${siteUrl.value}/llms.txt`)

useSeoMeta({
  title: 'Gazi Rehber — Gazi Üniversitesi Öğrenci Rehberi',
  description: 'Gazi Üniversitesi öğrencileri için akademik bürokrasi, dilekçe ve mazeret süreçleri, kampüs yaşamı, öğrenci toplulukları ve resmi bağlantılar rehberi.',
  ogTitle: 'Gazi Rehber — Gazi Üniversitesi Açık Kaynak Öğrenci Rehberi',
  ogDescription: 'Dilekçe, mazeret sınavı, OBS/BYS, kampüs ulaşımı, öğrenci toplulukları ve resmi üniversite portallarına tek yerden ulaşın.',
})

interface QuickTopicChip {
  label: string
  searchQuery?: string
  to?: string
}

const QUICK_TOPIC_CHIPS: QuickTopicChip[] = [
  { label: 'Dilekçe & Mazeret', searchQuery: 'dilekçe' },
  { label: 'OBS / BYS', searchQuery: 'OBS' },
  { label: 'Kampüs Ulaşım', to: '/rehber?category=kampus' },
  { label: 'Topluluklar', to: '/topluluklar' },
]

interface QuickAccessCard {
  title: string
  description: string
  to: string
  icon: Component
  accentClass: string
}

const QUICK_ACCESS_CARDS: QuickAccessCard[] = [
  {
    title: 'Yeni Başlayanlar',
    description: 'Kayıt, öğrenci kimliği, OBS/BYS ilk giriş ve kampüse uyum adımları.',
    to: '/rehber?category=yeni-baslayanlar',
    icon: IconCompass,
    accentClass: 'bg-brand-sky-soft text-brand-primary border-brand-sky',
  },
  {
    title: 'Dilekçe & Bürokrasi',
    description: 'Mazeret sınavı, sağlık raporu, izin ve öğrenci işleri başvuru süreçleri.',
    to: '/rehber?category=burokrasi',
    icon: IconFileText,
    accentClass: 'bg-status-warning-bg text-status-warning border-status-warning/20',
  },
  {
    title: 'Kampüs & Ulaşım',
    description: 'Kampüsler arası ulaşım, yemekhane, kütüphane ve kampüs olanakları.',
    to: '/rehber?category=kampus',
    icon: IconBuilding,
    accentClass: 'bg-status-success-bg text-status-success border-status-success/20',
  },
  {
    title: 'Öğrenci Toplulukları',
    description: 'Teknoloji, kültür-sanat, spor ve kariyer kulüplerini keşfet.',
    to: '/topluluklar',
    icon: IconUsers,
    accentClass: 'bg-cat-plum-bg text-cat-plum border-cat-plum/20',
  },
  {
    title: 'Merkezi Bağlantılar',
    description: 'OBS, BYS, yemekhane ve fakülte duyuru portallarına tek geçitten eriş.',
    to: '/baglantilar',
    icon: IconLink,
    accentClass: 'bg-brand-primary-soft text-brand-primary border-brand-primary-subtle',
  },
  {
    title: 'Öğrenci Araçları',
    description: 'Gazi öğrencilerinin geliştirdiği açık kaynak araçlar ve proje fikirleri.',
    to: '/uygulamalar',
    icon: IconApps,
    accentClass: 'bg-brand-teal-soft text-brand-teal-hover border-brand-teal/25',
  },
]

const { data: recentGuides } = await useAsyncData('home-guides', () =>
  queryCollection('rehber')
    .select('path', 'title', 'description', 'category', 'tags', 'updatedAt')
    .limit(6)
    .all(),
)

const { data: featuredLinks } = await useAsyncData('home-featured-links', () =>
  queryCollection('baglantilar')
    .where('featured', '=', true)
    .order('order', 'ASC')
    .limit(3)
    .all(),
)

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  }
  catch {
    return url
  }
}
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section class="relative overflow-hidden border-b border-border-default bg-gradient-to-b from-brand-primary-soft/90 via-brand-sky-subtle/50 to-white">
      <div class="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <div class="mx-auto max-w-3xl text-center">
          <div class="inline-flex items-center gap-2 rounded-full border border-brand-sky bg-white/95 px-3.5 py-1 text-xs font-semibold text-brand-primary shadow-xs">
            <span class="size-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
            <span>Gazi Üniversitesi Açık Kaynak Öğrenci Rehberi</span>
          </div>

          <h1 class="mt-5 font-heading text-3xl font-extrabold tracking-tight text-brand-primary-deep sm:text-5xl sm:leading-[1.12]">
            Gazi'de aradığın her bilgi,
            <span class="text-brand-primary">sade ve tek yerde.</span>
          </h1>

          <p class="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-text-body sm:text-lg">
            Dilekçe ve mazeret sınavından OBS/BYS kullanımına, kampüs ulaşımından öğrenci topluluklarına kadar güncel ve doğrulanmış öğrenci rehberi.
          </p>

          <!-- Prominent Hero Search -->
          <div class="mx-auto mt-8 max-w-2xl">
            <SharedSearchTriggerBar
              variant="hero"
              placeholder="Dilekçe, mazeret sınavı, OBS, kampüs veya ulaşım ara..."
            />
          </div>

          <!-- Quick Topic Chips -->
          <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span class="mr-1 text-xs font-medium text-text-muted">
              Hızlı konular:
            </span>
            <template v-for="chip in QUICK_TOPIC_CHIPS" :key="chip.label">
              <button
                v-if="chip.searchQuery"
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full border border-border-default bg-white px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
                @click="openSearch(chip.searchQuery)"
              >
                <IconSearch class="size-3.5 text-brand-primary/80" :stroke="2" aria-hidden="true" />
                <span>{{ chip.label }}</span>
              </button>

              <NuxtLink
                v-else-if="chip.to"
                :to="chip.to"
                class="inline-flex items-center gap-1 rounded-full border border-border-default bg-white px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              >
                <span>{{ chip.label }}</span>
                <IconArrowRight class="size-3 text-text-subtle" :stroke="2" aria-hidden="true" />
              </NuxtLink>
            </template>
          </div>
        </div>
      </div>
    </section>

    <!-- Quick Access Cards Grid (6 Cards) -->
    <section
      aria-labelledby="quick-access-heading"
      class="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-14"
    >
      <div class="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="quick-access-heading" class="font-heading text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
            Hızlı Erişim
          </h2>
          <p class="mt-1 text-sm text-text-muted">
            En sık ihtiyaç duyulan konu başlıkları ve öğrenci dizinlerine tek tıkla geçin.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink
          v-for="card in QUICK_ACCESS_CARDS"
          :key="card.to"
          :to="card.to"
          class="group flex flex-col justify-between rounded-2xl border border-border-default bg-bg-card p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-primary/35 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
        >
          <div>
            <div class="flex items-start justify-between gap-3">
              <div
                :class="[
                  'flex size-10 shrink-0 items-center justify-center rounded-xl border',
                  card.accentClass,
                ]"
                aria-hidden="true"
              >
                <component :is="card.icon" class="size-5" :stroke="1.9" />
              </div>

              <IconArrowRight
                class="size-4 text-text-subtle transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-brand-primary"
                :stroke="2"
                aria-hidden="true"
              />
            </div>

            <h3 class="mt-4 font-heading text-base font-bold text-text-primary transition-colors group-hover:text-brand-primary">
              {{ card.title }}
            </h3>

            <p class="mt-1.5 text-sm leading-relaxed text-text-body">
              {{ card.description }}
            </p>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- Recent Guides Section -->
    <section
      aria-labelledby="recent-guides-heading"
      class="border-y border-border-subtle bg-bg-subtle/60"
    >
      <div class="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-14">
        <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="recent-guides-heading" class="font-heading text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
              Güncel Rehberler
            </h2>
            <p class="mt-1 text-sm text-text-muted">
              Adım adım hazırlanmış, doğrulanmış akademik ve kampüs rehberleri.
            </p>
          </div>

          <NuxtLink
            to="/rehber"
            class="inline-flex w-fit items-center gap-1.5 rounded-lg border border-border-default bg-white px-3.5 py-2 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft"
          >
            <span>Tüm Rehberler</span>
            <IconArrowRight class="size-4" :stroke="2" aria-hidden="true" />
          </NuxtLink>
        </div>

        <div
          v-if="recentGuides && recentGuides.length > 0"
          class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          <RehberCard
            v-for="guide in recentGuides"
            :key="guide.path"
            :guide="guide"
          />
        </div>

        <SharedEmptyState
          v-else
          :icon="IconBook"
          title="Henüz rehber eklenmedi"
          description="Gazi Üniversitesi öğrencileri için ilk rehberi önerebilir veya GitHub üzerinden doğrudan katkı sağlayabilirsiniz."
          cta-label="Rehber Öner"
          cta-to="/katki?type=info-suggestion"
        />
      </div>
    </section>

    <!-- Featured Official Links Strip -->
    <section
      v-if="featuredLinks && featuredLinks.length > 0"
      aria-labelledby="featured-links-heading"
      class="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-14"
    >
      <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="featured-links-heading" class="font-heading text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
            Öne Çıkan Resmi Bağlantılar
          </h2>
          <p class="mt-1 text-sm text-text-muted">
            Üniversitenin en sık kullanılan öğrenci sistemlerine doğrudan geçiş.
          </p>
        </div>

        <NuxtLink
          to="/baglantilar"
          class="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-brand-primary hover:underline"
        >
          <span>Tüm Bağlantıları Gör</span>
          <IconArrowRight class="size-4" :stroke="2" aria-hidden="true" />
        </NuxtLink>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <a
          v-for="link in featuredLinks"
          :key="link.url"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex flex-col justify-between rounded-2xl border border-border-default bg-bg-card p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-primary/35 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <SharedCategoryBadge
                :category="link.category"
                collection="baglantilar"
              />
              <IconExternalLink
                class="size-4 text-text-subtle transition-colors group-hover:text-brand-primary"
                :stroke="2"
                aria-hidden="true"
              />
            </div>

            <h3 class="mt-3 font-heading text-base font-bold text-text-primary transition-colors group-hover:text-brand-primary">
              {{ link.title }}
            </h3>

            <p class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-text-body">
              {{ link.description }}
            </p>
          </div>

          <div class="mt-4 flex items-center gap-1.5 border-t border-border-subtle pt-3 font-mono text-xs text-text-muted">
            <IconLink class="size-3.5 shrink-0 text-brand-teal" :stroke="2" aria-hidden="true" />
            <span class="truncate">{{ extractDomain(link.url) }}</span>
          </div>
        </a>
      </div>
    </section>

    <!-- Open-Source & AI (llms.txt) Dark Navy CTA Card -->
    <section
      aria-labelledby="oss-ai-cta-heading"
      class="mx-auto max-w-[1200px] px-4 pt-2 pb-16 sm:px-6 lg:pb-20"
    >
      <div class="relative overflow-hidden rounded-3xl border border-brand-primary-dark bg-brand-primary p-6 text-white shadow-card sm:p-10">
        <div
          class="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-brand-sky/10 blur-3xl"
          aria-hidden="true"
        />

        <div class="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div class="lg:col-span-7">
            <div class="inline-flex items-center gap-1.5 rounded-full border border-brand-sky/30 bg-brand-primary-dark/80 px-3 py-1 text-xs font-medium text-brand-sky">
              <IconSparkles class="size-3.5" :stroke="2" aria-hidden="true" />
              <span>Açık Kaynak & Yapay Zeka Dostu</span>
            </div>

            <h2 id="oss-ai-cta-heading" class="mt-4 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Gazi Rehber öğrencilerle birlikte büyüyor.
            </h2>

            <p class="mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              Eksik gördüğün bir süreci ekleyebilir, değişen duyuruları güncelleyebilir veya tüm rehber dizinini yapay zeka asistanlarına doğrudan kaynak olarak verebilirsin.
            </p>

            <!-- Clickable llms.txt showcase -->
            <div class="mt-5">
              <a
                href="/llms.txt"
                class="inline-flex max-w-full items-center gap-2 rounded-xl border border-brand-sky/30 bg-brand-primary-deep/80 px-3.5 py-2 font-mono text-xs text-brand-sky transition-colors hover:border-brand-sky/60 hover:bg-brand-primary-deep hover:text-white sm:text-sm"
              >
                <IconFileText class="size-4 shrink-0 text-brand-sky" :stroke="2" aria-hidden="true" />
                <span class="truncate">{{ llmsDisplayUrl }}</span>
                <IconArrowUpRight class="size-4 shrink-0 opacity-80" :stroke="2" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div class="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:flex-col xl:flex-row xl:justify-end">
            <a
              :href="githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-brand-sky/40 bg-brand-primary-hover px-5 text-sm font-semibold text-white transition-colors hover:border-brand-sky/70 hover:bg-brand-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky/60"
            >
              <IconBrandGithub class="size-4.5 shrink-0" :stroke="2" aria-hidden="true" />
              <span>GitHub'da Katkıda Bulun</span>
            </a>

            <NuxtLink
              to="/katki"
              class="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-sky-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <IconMessagePlus class="size-4.5 shrink-0" :stroke="2" aria-hidden="true" />
              <span>Bilgi Öner</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
