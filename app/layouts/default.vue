<script setup lang="ts">
import SiteFooter from '~/components/layout/SiteFooter.vue'
import SiteNavbar from '~/components/layout/SiteNavbar.vue'
import SearchModal from '~/components/shared/SearchModal.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg-page text-text-primary antialiased">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-modal"
    >
      Ana içeriğe atla
    </a>

    <SiteNavbar />

    <main id="main-content" class="flex-1">
      <slot />
    </main>

    <SiteFooter />
    <SearchModal />
  </div>
</template>
