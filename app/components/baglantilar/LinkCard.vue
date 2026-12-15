<script setup lang="ts">
import type { BaglantilarCollectionItem } from '@nuxt/content'
import { IconExternalLink, IconStar } from '@tabler/icons-vue'

const props = defineProps<{
  item: BaglantilarCollectionItem
}>()

const displayHost = computed(() => {
  try {
    const parsed = new URL(props.item.url)
    const host = parsed.hostname.replace(/^www\./i, '')
    const path = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/$/, '')
    return `${host}${path}`
  }
  catch {
    return props.item.url
      .replace(/^https?:\/\/(www\.)?/i, '')
      .replace(/\/$/, '')
  }
})
</script>

<template>
  <a
    :href="item.url"
    target="_blank"
    rel="noopener noreferrer"
    class="group flex flex-col justify-between rounded-xl border border-border-default bg-bg-card p-5 transition-all duration-150 hover:border-brand-primary/40 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
  >
    <div>
      <div class="flex items-start justify-between gap-3">
        <h3 class="text-base font-semibold tracking-tight text-text-primary transition-colors group-hover:text-brand-primary">
          {{ item.title }}
        </h3>
        <span
          class="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary transition-colors group-hover:bg-brand-primary group-hover:text-white"
          aria-hidden="true"
        >
          <IconExternalLink class="size-4" :stroke="2" />
        </span>
      </div>

      <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-text-body">
        {{ item.description }}
      </p>
    </div>

    <div class="mt-4 flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
      <span class="truncate font-mono text-xs text-text-muted group-hover:text-brand-primary">
        {{ displayHost }}
      </span>

      <span
        v-if="item.featured"
        class="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-sky-soft px-2 py-0.5 text-[11px] font-medium text-brand-primary"
      >
        <IconStar class="size-3" :stroke="2" aria-hidden="true" />
        <span>Sık Kullanılan</span>
      </span>
    </div>
  </a>
</template>
