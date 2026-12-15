<script setup lang="ts">
import { IconMenu2, IconPlus, IconSearch } from '@tabler/icons-vue'
import GaziLogo from '~/components/layout/GaziLogo.vue'
import MobileDrawer from '~/components/layout/MobileDrawer.vue'
import SearchTriggerBar from '~/components/shared/SearchTriggerBar.vue'

const route = useRoute()
const { open: openSearch } = useGlobalSearch()
const mobileMenuOpen = ref(false)

const NAV_LINKS = [
  { label: 'Rehberler', to: '/rehber' },
  { label: 'Topluluklar', to: '/topluluklar' },
  { label: 'Bağlantılar', to: '/baglantilar' },
  { label: 'Uygulamalar', to: '/uygulamalar' },
] as const

function isActive(path: string): boolean {
  return route.path === path || route.path.startsWith(`${path}/`)
}
</script>

<template>
  <header
    class="sticky top-0 z-40 w-full border-b border-border-default bg-bg-page/95 backdrop-blur-md supports-[backdrop-filter]:bg-bg-page/85"
  >
    <div class="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
      <!-- Brand -->
      <NuxtLink
        to="/"
        class="inline-flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
      >
        <GaziLogo />
      </NuxtLink>

      <!-- Desktop Navigation -->
      <nav aria-label="Ana gezinme" class="hidden items-center gap-1 md:flex">
        <NuxtLink
          v-for="item in NAV_LINKS"
          :key="item.to"
          :to="item.to"
          :class="[
            'rounded-lg px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40',
            isActive(item.to)
              ? 'bg-brand-primary-soft font-semibold text-brand-primary'
              : 'font-medium text-text-secondary hover:bg-bg-subtle hover:text-brand-primary',
          ]"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <!-- Desktop Actions -->
      <div class="hidden items-center gap-2.5 md:flex">
        <SearchTriggerBar variant="navbar" />

        <NuxtLink
          to="/katki"
          class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
        >
          <IconPlus class="size-4" :stroke="2.2" aria-hidden="true" />
          <span>Katkıda Bulun</span>
        </NuxtLink>
      </div>

      <!-- Mobile Actions -->
      <div class="flex items-center gap-1.5 md:hidden">
        <button
          type="button"
          aria-label="Rehberlerde ara"
          class="inline-flex size-9 items-center justify-center rounded-lg border border-border-default bg-bg-subtle text-text-secondary transition-colors hover:border-border-strong hover:bg-bg-card hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
          @click="openSearch()"
        >
          <IconSearch class="size-4.5" :stroke="2" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label="Menüyü aç"
          :aria-expanded="mobileMenuOpen"
          class="inline-flex size-9 items-center justify-center rounded-lg border border-border-default bg-bg-card text-text-primary transition-colors hover:border-border-strong hover:bg-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
          @click="mobileMenuOpen = true"
        >
          <IconMenu2 class="size-5" :stroke="2" aria-hidden="true" />
        </button>
      </div>
    </div>

    <MobileDrawer v-model:open="mobileMenuOpen" />
  </header>
</template>
