<script setup lang="ts">
import {
  BAGLANTI_CATEGORIES,
  PLATFORM_LABELS,
  REHBER_CATEGORIES,
  REPORT_TYPE_META,
  UYGULAMA_STATUSES,
  type BadgeTone,
  type CategoryMeta,
} from '~~/shared/constants/categories'

export type ExtendedBadgeTone = BadgeTone | 'bordo' | 'gold' | 'olive' | 'plum'
export type BadgeCollection = 'rehber' | 'baglantilar' | 'uygulama-status' | 'platform' | 'report'

const props = withDefaults(
  defineProps<{
    label?: string
    category?: string
    collection?: BadgeCollection
    tone?: ExtendedBadgeTone
    size?: 'sm' | 'md'
    dot?: boolean
  }>(),
  {
    collection: 'rehber',
    size: 'sm',
    dot: false,
  },
)

const COLLECTION_MAPS: Record<BadgeCollection, Record<string, CategoryMeta>> = {
  rehber: REHBER_CATEGORIES,
  baglantilar: BAGLANTI_CATEGORIES,
  'uygulama-status': UYGULAMA_STATUSES,
  platform: PLATFORM_LABELS,
  report: REPORT_TYPE_META,
}

const resolvedMeta = computed<CategoryMeta | undefined>(() => {
  if (!props.category)
    return undefined
  return COLLECTION_MAPS[props.collection]?.[props.category]
})

const resolvedLabel = computed(() => props.label || resolvedMeta.value?.label || props.category || '')
const resolvedTone = computed<ExtendedBadgeTone>(() => props.tone || resolvedMeta.value?.tone || 'slate')

const TONE_CLASSES: Record<ExtendedBadgeTone, { badge: string, dot: string }> = {
  navy: {
    badge: 'bg-brand-primary-soft text-brand-primary dark:text-brand-sky border-brand-primary-subtle',
    dot: 'bg-brand-primary dark:bg-brand-sky',
  },
  sky: {
    badge: 'bg-brand-sky-soft text-brand-primary dark:text-brand-sky border-brand-sky/60',
    dot: 'bg-brand-teal',
  },
  emerald: {
    badge: 'bg-status-success-bg text-status-success border-status-success/20',
    dot: 'bg-status-success',
  },
  amber: {
    badge: 'bg-status-warning-bg text-status-warning border-status-warning/20',
    dot: 'bg-status-warning',
  },
  rose: {
    badge: 'bg-status-danger-bg text-status-danger border-status-danger/20',
    dot: 'bg-status-danger',
  },
  slate: {
    badge: 'bg-cat-slate-bg text-cat-slate border-border-default',
    dot: 'bg-cat-slate',
  },
  bordo: {
    badge: 'bg-cat-bordo-bg text-cat-bordo border-cat-bordo/20',
    dot: 'bg-cat-bordo',
  },
  gold: {
    badge: 'bg-cat-gold-bg text-cat-gold border-cat-gold/20',
    dot: 'bg-cat-gold',
  },
  olive: {
    badge: 'bg-cat-olive-bg text-cat-olive border-cat-olive/20',
    dot: 'bg-cat-olive',
  },
  plum: {
    badge: 'bg-cat-plum-bg text-cat-plum border-cat-plum/20',
    dot: 'bg-cat-plum',
  },
}

const toneStyle = computed(() => TONE_CLASSES[resolvedTone.value] ?? TONE_CLASSES.slate)
</script>

<template>
  <span
    :class="[
      'inline-flex shrink-0 items-center gap-1.5 rounded-full border font-medium whitespace-nowrap',
      size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px] leading-4',
      toneStyle.badge,
    ]"
  >
    <span
      v-if="dot"
      :class="['size-1.5 rounded-full', toneStyle.dot]"
      aria-hidden="true"
    />
    <slot>{{ resolvedLabel }}</slot>
  </span>
</template>
