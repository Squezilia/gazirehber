<script setup lang="ts">
import type { NuxtError } from '#app'
import type { Component } from 'vue'
import {
  IconAlertTriangle,
  IconArrowRight,
  IconBook2,
  IconCompass,
  IconFileText,
  IconFlag,
  IconHome,
  IconLink,
  IconMapPin,
  IconMapPinOff,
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
      <!-- 404: Beşevler Campus Blueprint Experience -->
      <section
        v-if="is404"
        class="mx-auto max-w-[920px] px-4 py-10 sm:px-6 sm:py-14"
      >
        <!-- Layered Architectural Blueprint Stage -->
        <div
          class="relative overflow-hidden rounded-2xl border border-brand-sky bg-brand-sky-subtle px-5 py-6 shadow-card sm:px-8 sm:py-8"
        >
          <!-- Coordinate Blueprint Grid Layer -->
          <div
            class="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(17,57,113,0.065)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,57,113,0.065)_1px,transparent_1px)] bg-[size:28px_28px]"
            aria-hidden="true"
          />

          <!-- Soft Architectural Vignette -->
          <div
            class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.72)_0%,rgba(244,251,255,0.18)_58%,rgba(187,227,250,0.22)_100%)]"
            aria-hidden="true"
          />

          <!-- Dashed Teal Campus Route Curve & Waypoint Nodes -->
          <svg
            viewBox="0 0 880 300"
            fill="none"
            preserveAspectRatio="none"
            class="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <!-- Subtle Architectural Arc Guides -->
            <circle
              cx="440"
              cy="152"
              r="112"
              stroke="#113971"
              stroke-opacity="0.09"
              stroke-width="1"
              stroke-dasharray="4 6"
            />
            <circle
              cx="440"
              cy="152"
              r="164"
              stroke="#00a3b4"
              stroke-opacity="0.12"
              stroke-width="1"
            />

            <!-- Winding Campus Route Curve -->
            <path
              d="M -20 225 C 120 225, 165 86, 305 110 C 375 122, 400 185, 440 152 C 490 110, 565 74, 675 126 C 755 164, 810 112, 900 92"
              stroke="#00a3b4"
              stroke-opacity="0.65"
              stroke-width="2.5"
              stroke-dasharray="7 7"
              stroke-linecap="round"
            />

            <!-- Secondary Cross Route -->
            <path
              d="M 110 315 C 175 235, 225 215, 290 218"
              stroke="#113971"
              stroke-opacity="0.16"
              stroke-width="1.5"
              stroke-dasharray="4 5"
            />

            <!-- Waypoint Dots -->
            <g>
              <circle cx="152" cy="148" r="6" fill="#ffffff" stroke="#00a3b4" stroke-width="2.5" />
              <circle cx="152" cy="148" r="2" fill="#113971" />

              <circle cx="295" cy="109" r="5" fill="#ffffff" stroke="#113971" stroke-opacity="0.55" stroke-width="2" />

              <circle cx="672" cy="125" r="6" fill="#ffffff" stroke="#00a3b4" stroke-width="2.5" />
              <circle cx="672" cy="125" r="2" fill="#113971" />

              <circle cx="776" cy="133" r="4.5" fill="#ffffff" stroke="#113971" stroke-opacity="0.45" stroke-width="2" />
            </g>
          </svg>

          <!-- Top Coordinate & Status Strip -->
          <div class="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
            <span class="font-mono text-xs font-medium tracking-wider text-brand-primary/80">
              39°56'N · 32°49'E · BEŞEVLER
            </span>

            <span
              class="inline-flex items-center gap-1.5 rounded-full border border-brand-sky bg-white/90 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-brand-primary backdrop-blur-xs"
            >
              <span class="size-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
              <span>ROTA EŞLEŞMEDİ</span>
            </span>
          </div>

          <!-- Centerpiece Wayfinding Signage: 4 [Medallion] 4 -->
          <div class="relative z-10 my-9 flex items-center justify-center gap-4 select-none sm:my-12 sm:gap-7">
            <span class="text-7xl font-extrabold leading-none tracking-tighter text-brand-primary sm:text-8xl md:text-[7.5rem]">
              4
            </span>

            <div
              class="flex size-20 shrink-0 items-center justify-center rounded-full bg-brand-primary text-white shadow-md ring-8 ring-brand-sky/70 sm:size-24 md:size-28"
              aria-hidden="true"
            >
              <IconMapPinOff class="size-9 sm:size-11 md:size-12" :stroke="1.75" />
            </div>

            <span class="text-7xl font-extrabold leading-none tracking-tighter text-brand-primary sm:text-8xl md:text-[7.5rem]">
              4
            </span>
          </div>

          <!-- Bottom Blueprint Scale Strip -->
          <div class="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-brand-sky/70 pt-3 font-mono text-[11px] text-text-muted">
            <span>GAZİ REHBER · KAMPÜS PLANI</span>
            <span>HEDEF SAYFA BULUNAMADI</span>
          </div>
        </div>

        <!-- Copy & Recovery Actions -->
        <div class="mt-8 text-center">
          <div class="inline-flex items-center gap-1.5 rounded-full border border-brand-sky bg-brand-sky-soft px-3 py-1 text-xs font-semibold text-brand-primary">
            <IconCompass class="size-3.5 text-brand-teal" :stroke="2" aria-hidden="true" />
            <span>Sayfa Bulunamadı</span>
          </div>

          <h1 class="mt-4 text-2xl font-bold tracking-tight text-brand-primary sm:text-3xl">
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
              class="inline-flex h-10 items-center gap-2 rounded-lg border border-brand-primary-subtle bg-brand-primary-soft px-4.5 text-sm font-medium text-brand-primary transition-colors hover:border-brand-sky-strong hover:bg-brand-sky-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              @click="navigateToTarget('/rehber')"
            >
              <IconBook2 class="size-4" :stroke="2" aria-hidden="true" />
              <span>Rehberlere Göz At</span>
            </button>

            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-white px-4.5 text-sm font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-bg-subtle hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              @click="navigateToTarget('/katki?type=broken-link')"
            >
              <IconFlag class="size-4" :stroke="2" aria-hidden="true" />
              <span>Kırık Link Bildir</span>
            </button>
          </div>
        </div>

        <!-- 4 Quick Destination Cards -->
        <div class="mt-12 border-t border-border-default pt-8">
          <h2 class="mb-4 text-center text-xs font-semibold tracking-wider text-text-muted uppercase">
            Sık Aranan Duraklar
          </h2>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              v-for="item in QUICK_DESTINATIONS"
              :key="item.to"
              type="button"
              class="group flex flex-col justify-between rounded-xl border border-border-default bg-white p-4 text-left shadow-card transition-all duration-150 hover:border-brand-sky-strong hover:bg-brand-sky-subtle/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              @click="navigateToTarget(item.to)"
            >
              <div class="flex items-center justify-between gap-2">
                <span
                  class="flex size-9 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary transition-colors group-hover:bg-brand-primary group-hover:text-white"
                  aria-hidden="true"
                >
                  <component :is="item.icon" class="size-4.5" :stroke="1.9" />
                </span>
                <IconArrowRight
                  class="size-4 text-text-subtle transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand-primary"
                  :stroke="2"
                  aria-hidden="true"
                />
              </div>

              <div class="mt-3.5">
                <p class="text-sm font-semibold text-text-primary group-hover:text-brand-primary">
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
        <div class="w-full rounded-2xl border border-border-default bg-white p-7 text-center shadow-card sm:p-9">
          <div
            class="mx-auto flex size-14 items-center justify-center rounded-full bg-status-warning-bg text-status-warning ring-8 ring-status-warning-bg/60"
            aria-hidden="true"
          >
            <IconAlertTriangle class="size-7" :stroke="1.8" />
          </div>

          <h1 class="mt-5 text-xl font-bold tracking-tight text-brand-primary sm:text-2xl">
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
              class="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-white px-4.5 text-sm font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-bg-subtle hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              @click="handleReload"
            >
              <IconRefresh class="size-4" :stroke="2" aria-hidden="true" />
              <span>Sayfayı Yenile</span>
            </button>
          </div>

          <button
            type="button"
            class="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-text-muted underline-offset-3 transition-colors hover:text-brand-primary hover:underline"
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
