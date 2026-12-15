<script setup lang="ts">
import type { NuxtError } from '#app'
import type { Component } from 'vue'
import {
  IconAlertTriangle,
  IconArrowRight,
  IconBook2,
  IconFileText,
  IconFlag,
  IconHome,
  IconLink,
  IconMapPin,
  IconRefresh,
  IconSchool,
} from '@tabler/icons-vue'
import SiteFooter from '~/components/layout/SiteFooter.vue'
import SiteNavbar from '~/components/layout/SiteNavbar.vue'
import SearchModal from '~/components/shared/SearchModal.vue'

const props = defineProps<{
  error: NuxtError
}>()

const route = useRoute()
const { init: initColorMode } = useColorMode()

onMounted(() => {
  initColorMode()
})

watch(
  () => route.fullPath,
  () => {
    clearError()
  },
)

const is404 = computed(() => {
  const err = props.error as (NuxtError & { status?: number }) | undefined
  return err?.statusCode === 404 || err?.status === 404
})

useHead(() => ({
  title: is404.value
    ? 'Sayfa Bulunamadı — Gazi Rehber'
    : 'Bir Sorun Oluştu — Gazi Rehber',
  meta: [
    {
      name: 'robots',
      content: 'noindex, nofollow',
    },
  ],
}))

interface QuickDestination {
  title: string
  description: string
  to: string
  icon: Component
}

const QUICK_DESTINATIONS: QuickDestination[] = [
  {
    title: 'OBS & BYS',
    description: 'Notlar, ders kaydı ve sistem girişi',
    to: '/rehber/obs-bys-rehberi',
    icon: IconSchool,
  },
  {
    title: 'Dilekçe & Mazeret',
    description: 'Mazeret sınavı ve resmi başvurular',
    to: '/rehber/dilekce-ve-mazeret-sinavi',
    icon: IconFileText,
  },
  {
    title: 'Kampüs & Ulaşım',
    description: 'Yemekhane, ulaşım ve kampüs rehberi',
    to: '/rehber?category=kampus',
    icon: IconMapPin,
  },
  {
    title: 'Tüm Bağlantılar',
    description: 'Resmi Gazi portalları tek geçitte',
    to: '/baglantilar',
    icon: IconLink,
  },
]

function navigateToTarget(target: string) {
  clearError({ redirect: target })
}

function handleGoHome() {
  clearError({ redirect: '/' })
}

function handleReload() {
  if (import.meta.client) {
    window.location.reload()
  }
  else {
    clearError({ redirect: '/' })
  }
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg-page text-text-primary antialiased">
    <SiteNavbar />

    <main id="main-content" class="flex-1">
      <!-- 404 Page -->
      <section
        v-if="is404"
        class="mx-auto max-w-[920px] px-4 py-14 sm:px-6 sm:py-20"
      >
        <!-- Future Gazi University 404 splash art slot -->

        <!-- Copy & Recovery Actions -->
        <div class="text-center">
          <p class="font-mono text-sm font-semibold tracking-widest text-brand-teal-text">
            404
          </p>

          <h1 class="mt-2 font-heading text-3xl font-extrabold tracking-tight text-brand-primary-deep dark:text-text-primary sm:text-4xl">
            Bu sayfa kampüs haritasında yok
          </h1>

          <p class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-text-body sm:text-base">
            Aradığın rehber taşınmış ya da bağlantı eskimiş olabilir. Merak etme, bunun için öğrenci işlerine dilekçe yazmana gerek yok.
          </p>

          <!-- 3 Recovery CTAs -->
          <div class="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-primary px-4.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              @click="handleGoHome"
            >
              <IconHome class="size-4" :stroke="2" aria-hidden="true" />
              <span>Ana Sayfaya Dön</span>
            </button>

            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-lg border border-brand-primary-subtle bg-brand-primary-soft px-4.5 text-sm font-medium text-brand-primary dark:text-brand-sky transition-colors hover:border-brand-sky-strong hover:bg-brand-sky-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              @click="navigateToTarget('/rehber')"
            >
              <IconBook2 class="size-4" :stroke="2" aria-hidden="true" />
              <span>Rehberlere Göz At</span>
            </button>

            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-bg-card px-4.5 text-sm font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-bg-subtle hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              @click="navigateToTarget('/katki?type=broken-link')"
            >
              <IconFlag class="size-4" :stroke="2" aria-hidden="true" />
              <span>Kırık Link Bildir</span>
            </button>
          </div>
        </div>

        <!-- 4 Quick Destination Cards -->
        <div class="mt-14 border-t border-border-default pt-8">
          <h2 class="mb-4 text-center text-xs font-semibold tracking-wider text-text-muted uppercase">
            Sık Aranan Duraklar
          </h2>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              v-for="item in QUICK_DESTINATIONS"
              :key="item.to"
              type="button"
              class="group flex flex-col justify-between rounded-xl border border-border-default bg-bg-card p-4 text-left shadow-card transition-all duration-150 hover:border-brand-sky-strong hover:bg-brand-sky-subtle/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              @click="navigateToTarget(item.to)"
            >
              <div class="flex items-center justify-between gap-2">
                <span
                  class="flex size-9 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary dark:text-brand-sky transition-colors group-hover:bg-brand-primary group-hover:text-white"
                  aria-hidden="true"
                >
                  <component :is="item.icon" class="size-4.5" :stroke="1.9" />
                </span>
                <IconArrowRight
                  class="size-4 text-text-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand-primary dark:group-hover:text-brand-sky"
                  :stroke="2"
                  aria-hidden="true"
                />
              </div>

              <div class="mt-3.5">
                <p class="text-sm font-semibold text-text-primary group-hover:text-brand-primary dark:group-hover:text-brand-sky">
                  {{ item.title }}
                </p>
                <p class="mt-1 text-xs leading-relaxed text-text-muted">
                  {{ item.description }}
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      <!-- Non-404 Generic Friendly Error Card -->
      <section
        v-else
        class="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-16 sm:px-6 sm:py-24"
      >
        <div class="w-full rounded-2xl border border-border-default bg-bg-card p-7 text-center shadow-card sm:p-9">
          <div
            class="mx-auto flex size-14 items-center justify-center rounded-full bg-status-warning-bg text-status-warning ring-8 ring-status-warning-bg/60"
            aria-hidden="true"
          >
            <IconAlertTriangle class="size-7" :stroke="1.8" />
          </div>

          <h1 class="mt-5 text-xl font-bold tracking-tight text-brand-primary-deep dark:text-text-primary sm:text-2xl">
            Beklenmedik bir sorun oluştu
          </h1>

          <p class="mt-2.5 text-sm leading-relaxed text-text-body">
            Sayfa şu an açılamadı. Geçici bir aksaklık yaşanıyor olabilir; sayfayı yenileyebilir veya ana sayfaya dönüp devam edebilirsin.
          </p>

          <div class="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-primary px-4.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              @click="handleGoHome"
            >
              <IconHome class="size-4" :stroke="2" aria-hidden="true" />
              <span>Ana Sayfaya Dön</span>
            </button>

            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-bg-card px-4.5 text-sm font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-bg-subtle hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              @click="handleReload"
            >
              <IconRefresh class="size-4" :stroke="2" aria-hidden="true" />
              <span>Sayfayı Yenile</span>
            </button>
          </div>

          <button
            type="button"
            class="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-text-muted underline-offset-3 transition-colors hover:text-brand-primary dark:hover:text-brand-sky hover:underline"
            @click="navigateToTarget('/katki?type=error-report')"
          >
            <IconFlag class="size-3.5" :stroke="2" aria-hidden="true" />
            <span>Sorun devam ederse bize bildir</span>
          </button>
        </div>
      </section>
    </main>

    <SiteFooter />
    <SearchModal />
  </div>
</template>
