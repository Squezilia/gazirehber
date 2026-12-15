<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    active?: boolean
    count?: number
    disabled?: boolean
  }>(),
  {
    active: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()
</script>

<template>
  <button
    type="button"
    :aria-pressed="active"
    :disabled="disabled"
    :class="[
      'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40 disabled:pointer-events-none disabled:opacity-50',
      active
        ? 'border-brand-primary bg-brand-primary text-white shadow-xs'
        : 'border-border-default bg-bg-card text-text-secondary hover:border-brand-primary/40 hover:bg-brand-primary-soft/60 hover:text-brand-primary dark:hover:text-brand-sky',
    ]"
    @click="emit('click', $event)"
  >
    <slot name="icon" />
    <span>{{ label }}</span>
    <span
      v-if="typeof count === 'number'"
      :class="[
        'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none font-semibold',
        active ? 'bg-white/20 text-white' : 'bg-bg-muted text-text-muted',
      ]"
    >
      {{ count }}
    </span>
  </button>
</template>
