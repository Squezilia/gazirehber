<script setup lang="ts">
import { IconSearch } from '@tabler/icons-vue'

withDefaults(
  defineProps<{
    variant?: 'navbar' | 'hero'
    placeholder?: string
  }>(),
  {
    variant: 'navbar',
    placeholder: 'Rehberlerde ara...',
  },
)

const { open } = useGlobalSearch()
const shortcutLabel = ref('Ctrl K')

onMounted(() => {
  if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    shortcutLabel.value = '⌘K'
  }
})
</script>

<template>
  <button
    type="button"
    :aria-label="placeholder"
    :class="[
      'group flex items-center justify-between gap-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40',
      variant === 'hero'
        ? 'h-13 w-full rounded-xl border border-border-strong bg-bg-card px-4 text-sm text-text-muted shadow-card hover:border-brand-primary/60 hover:text-text-secondary sm:text-base'
        : 'h-9 w-52 rounded-lg border border-border-default bg-bg-subtle px-3 text-sm text-text-muted hover:border-border-strong hover:bg-bg-card hover:text-text-secondary lg:w-64',
    ]"
    @click="open()"
  >
    <span class="flex min-w-0 items-center gap-2.5">
      <IconSearch
        :class="[
          'shrink-0 transition-colors',
          variant === 'hero'
            ? 'size-5 text-brand-primary'
            : 'size-4 text-text-subtle group-hover:text-brand-primary',
        ]"
        :stroke="2"
        aria-hidden="true"
      />
      <span class="truncate">{{ placeholder }}</span>
    </span>

    <kbd
      :class="[
        'hidden shrink-0 items-center rounded-md border border-border-default bg-bg-card px-1.5 py-0.5 font-mono text-[11px] font-medium text-text-muted sm:inline-flex',
        variant === 'hero' ? 'bg-bg-subtle px-2 py-1 text-xs' : '',
      ]"
    >
      {{ shortcutLabel }}
    </kbd>
  </button>
</template>
