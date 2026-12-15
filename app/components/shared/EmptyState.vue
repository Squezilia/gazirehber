<script setup lang="ts">
import { IconArrowRight, IconInbox, IconRotate } from '@tabler/icons-vue'
import type { Component } from 'vue'

withDefaults(
  defineProps<{
    title: string
    description: string
    icon?: Component
    showReset?: boolean
    resetLabel?: string
    ctaLabel?: string
    ctaTo?: string
  }>(),
  {
    showReset: false,
    resetLabel: 'Filtreleri Sıfırla',
    ctaLabel: 'Katkıda Bulun',
    ctaTo: '/katki',
  },
)

const emit = defineEmits<{
  reset: []
}>()
</script>

<template>
  <div
    class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-bg-subtle/70 px-6 py-12 text-center"
  >
    <div
      class="mb-4 flex size-12 items-center justify-center rounded-full bg-brand-primary-soft text-brand-primary"
      aria-hidden="true"
    >
      <component :is="icon || IconInbox" class="size-6" :stroke="1.75" />
    </div>

    <h3 class="text-base font-semibold text-text-primary">
      {{ title }}
    </h3>

    <p class="mt-1.5 max-w-md text-sm leading-relaxed text-text-muted">
      {{ description }}
    </p>

    <div
      v-if="showReset || (ctaLabel && ctaTo)"
      class="mt-6 flex flex-wrap items-center justify-center gap-3"
    >
      <button
        v-if="showReset"
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-bg-card px-3.5 text-sm font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft/60 hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
        @click="emit('reset')"
      >
        <IconRotate class="size-4" :stroke="1.9" aria-hidden="true" />
        <span>{{ resetLabel }}</span>
      </button>

      <NuxtLink
        v-if="ctaLabel && ctaTo"
        :to="ctaTo"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-4 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
      >
        <span>{{ ctaLabel }}</span>
        <IconArrowRight class="size-4" :stroke="2" aria-hidden="true" />
      </NuxtLink>
    </div>
  </div>
</template>
