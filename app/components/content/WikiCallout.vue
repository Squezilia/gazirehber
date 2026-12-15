<script setup lang="ts">
import {
  IconAlertTriangle,
  IconBulb,
  IconInfoCircle,
} from '@tabler/icons-vue'
import type { Component } from 'vue'

export type WikiCalloutType = 'info' | 'warning' | 'tip'

const props = withDefaults(
  defineProps<{
    type?: WikiCalloutType
    title?: string
  }>(),
  {
    type: 'info',
  },
)

interface VariantConfig {
  defaultTitle: string
  icon: Component
  containerClass: string
  headerClass: string
  ribbonClass: string
}

const VARIANTS: Record<WikiCalloutType, VariantConfig> = {
  info: {
    defaultTitle: 'Bilgi',
    icon: IconInfoCircle,
    containerClass: 'border-brand-sky bg-brand-sky-subtle text-text-secondary',
    headerClass: 'text-brand-primary',
    ribbonClass: 'text-brand-primary',
  },
  warning: {
    defaultTitle: 'Dikkat',
    icon: IconAlertTriangle,
    containerClass: 'border-status-warning/30 bg-status-warning-bg text-text-secondary',
    headerClass: 'text-status-warning',
    ribbonClass: 'text-status-warning',
  },
  tip: {
    defaultTitle: 'İpucu',
    icon: IconBulb,
    containerClass: 'border-status-success/25 bg-status-success-bg text-text-secondary',
    headerClass: 'text-status-success',
    ribbonClass: 'text-status-success',
  },
}

const variant = computed(() => VARIANTS[props.type] ?? VARIANTS.info)
const resolvedTitle = computed(() => props.title?.trim() || variant.value.defaultTitle)
</script>

<template>
  <aside
    role="note"
    :class="[
      'relative my-6 overflow-hidden rounded-xl border px-4 py-4 pr-10 sm:px-5',
      variant.containerClass,
    ]"
  >
    <svg
      width="12"
      height="20"
      viewBox="0 0 12 20"
      fill="none"
      aria-hidden="true"
      :class="['pointer-events-none absolute top-0 right-4 select-none', variant.ribbonClass]"
    >
      <path d="M0 0H12V20L6 15.5L0 20V0Z" fill="currentColor" />
    </svg>

    <div
      :class="[
        'mb-1.5 flex items-center gap-2 text-sm font-semibold tracking-tight',
        variant.headerClass,
      ]"
    >
      <component :is="variant.icon" class="size-4.5 shrink-0" :stroke="2" aria-hidden="true" />
      <span>{{ resolvedTitle }}</span>
    </div>

    <div class="text-sm leading-relaxed text-text-secondary [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
      <slot />
    </div>
  </aside>
</template>
