<script setup lang="ts">
withDefaults(
  defineProps<{
    theme?: 'light' | 'dark'
    compact?: boolean
  }>(),
  {
    theme: 'light',
    compact: false,
  },
)
</script>

<template>
  <span class="inline-flex items-center gap-2.5 select-none">
    <img
      src="/logo.svg"
      alt="Gazi Rehber"
      width="36"
      height="36"
      class="size-9 shrink-0 rounded-full"
    >
    <span class="flex flex-col leading-none">
      <span class="flex items-baseline gap-1 text-[17px] tracking-tight">
        <span :class="theme === 'dark' ? 'font-bold text-white' : 'font-bold text-brand-primary'">
          Gazi
        </span>
        <span :class="theme === 'dark' ? 'font-semibold text-brand-sky' : 'font-semibold text-brand-teal'">
          Rehber
        </span>
      </span>
      <span
        v-if="!compact"
        :class="[
          'mt-1 font-mono text-[9.5px] font-medium tracking-[0.14em] uppercase',
          theme === 'dark' ? 'text-brand-sky/75' : 'text-text-muted',
        ]"
      >
        ÖĞRENCİ WİKİSİ
      </span>
    </span>
  </span>
</template>
