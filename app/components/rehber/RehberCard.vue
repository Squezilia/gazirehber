<script setup lang="ts">
import { IconArrowRight, IconCalendar } from '@tabler/icons-vue'
import type { RehberCategory } from '~~/shared/constants/categories'

export interface RehberCardItem {
  path: string
  title: string
  description: string
  category: RehberCategory
  tags?: string[]
  updatedAt?: string
}

const props = defineProps<{
  guide: RehberCardItem
}>()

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

const formattedDate = computed(() => {
  const raw = props.guide.updatedAt?.trim()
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

const visibleTags = computed(() => (props.guide.tags ?? []).slice(0, 3))
</script>

<template>
  <NuxtLink
    :to="guide.path"
    class="group flex h-full flex-col rounded-2xl border border-border-default bg-bg-card p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-primary/35 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
  >
    <div class="flex items-center justify-between gap-2">
      <SharedCategoryBadge
        :category="guide.category"
        collection="rehber"
        dot
      />

      <span
        v-if="formattedDate"
        class="inline-flex shrink-0 items-center gap-1 text-xs text-text-muted"
      >
        <IconCalendar class="size-3.5 text-text-subtle" :stroke="1.9" aria-hidden="true" />
        <time :datetime="guide.updatedAt">{{ formattedDate }}</time>
      </span>
    </div>

    <h3 class="mt-3 font-heading text-base font-bold leading-snug tracking-tight text-text-primary transition-colors group-hover:text-brand-primary">
      {{ guide.title }}
    </h3>

    <p class="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-text-body">
      {{ guide.description }}
    </p>

    <div class="mt-4 flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
      <div class="flex min-w-0 flex-wrap items-center gap-1.5">
        <span
          v-for="tag in visibleTags"
          :key="tag"
          class="inline-flex max-w-28 items-center truncate rounded-md border border-border-subtle bg-bg-subtle px-2 py-0.5 text-[11px] font-medium text-text-muted"
        >
          #{{ tag }}
        </span>
      </div>

      <span class="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-primary">
        <span>Oku</span>
        <IconArrowRight
          class="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
          :stroke="2.2"
          aria-hidden="true"
        />
      </span>
    </div>
  </NuxtLink>
</template>
