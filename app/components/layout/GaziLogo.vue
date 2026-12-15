<script setup lang="ts">
withDefaults(
  defineProps<{
    theme?: 'auto' | 'light' | 'dark'
  }>(),
  {
    theme: 'auto',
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
    <span class="inline-flex items-baseline text-[17px] leading-none tracking-tight">
      <span
        :class="[
          'font-bold',
          theme === 'dark'
            ? 'text-white'
            : theme === 'light'
              ? 'text-brand-primary'
              : 'text-brand-primary dark:text-white',
        ]"
      >
        Gazi
      </span>
      <span
        :class="[
          'font-bold',
          theme === 'dark'
            ? 'text-brand-sky'
            : theme === 'light'
              ? 'text-brand-teal-text'
              : 'text-brand-teal-text dark:text-brand-sky',
        ]"
      >
        Rehber
      </span>
    </span>
  </span>
</template>
