<script setup lang="ts">
import type { Component } from 'vue'
import {
  IconDeviceDesktopFilled,
  IconMoonFilled,
  IconSunFilled,
} from '@tabler/icons-vue'
import type { ColorModePreference } from '~/composables/useColorMode'

withDefaults(
  defineProps<{
    surface?: 'dark' | 'light'
  }>(),
  {
    surface: 'dark',
  },
)

const { preference, setPreference, init } = useColorMode()

onMounted(() => {
  init()
})

const OPTIONS: ReadonlyArray<{
  value: ColorModePreference
  label: string
  icon: Component
}> = [
  { value: 'light', label: 'Açık tema', icon: IconSunFilled },
  { value: 'dark', label: 'Koyu tema', icon: IconMoonFilled },
  { value: 'system', label: 'Sistem teması', icon: IconDeviceDesktopFilled },
]
</script>

<template>
  <div
    role="radiogroup"
    aria-label="Tema seçimi"
    :class="[
      'inline-flex h-9 items-center gap-1 rounded-full border p-1',
      surface === 'dark'
        ? 'border-white/15 bg-white/10'
        : 'border-border-default bg-bg-card',
    ]"
  >
    <button
      v-for="option in OPTIONS"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="preference === option.value"
      :aria-label="option.label"
      :title="option.label"
      :class="[
        'inline-flex size-7 items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2',
        surface === 'dark'
          ? preference === option.value
            ? 'bg-brand-sky text-brand-primary-deep shadow-xs focus-visible:ring-brand-sky/70'
            : 'text-white/70 hover:bg-white/10 hover:text-white focus-visible:ring-brand-sky/70'
          : preference === option.value
            ? 'bg-brand-primary text-brand-primary-soft shadow-xs focus-visible:ring-brand-primary/40'
            : 'text-text-body hover:bg-bg-subtle hover:text-text-primary focus-visible:ring-brand-primary/40',
      ]"
      @click="setPreference(option.value)"
    >
      <component :is="option.icon" class="size-4" aria-hidden="true" />
    </button>
  </div>
</template>
