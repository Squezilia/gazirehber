<script setup lang="ts">
import type { UygulamalarCollectionItem } from '@nuxt/content'
import type { Component } from 'vue'
import {
  IconApps,
  IconArrowRight,
  IconArrowUpRight,
  IconBrandGithub,
  IconBrandTelegram,
  IconBulb,
  IconCalculator,
  IconCode,
  IconDeviceMobile,
  IconFileText,
  IconMail,
  IconMapPin,
  IconRocket,
  IconRss,
  IconSchool,
  IconShieldCheck,
  IconToolsKitchen2,
  IconWorld,
} from '@tabler/icons-vue'
import {
  PLATFORM_LABELS,
  UYGULAMA_STATUSES,
  type UygulamaPlatform,
  type UygulamaStatus,
} from '~~/shared/constants/categories'
import type { ExtendedBadgeTone } from '~/components/shared/CategoryBadge.vue'

const props = defineProps<{
  app: UygulamalarCollectionItem
}>()

const ICON_MAP: Record<string, Component> = {
  calculator: IconCalculator,
  'device-mobile': IconDeviceMobile,
  'map-pin': IconMapPin,
  'tools-kitchen-2': IconToolsKitchen2,
  'file-text': IconFileText,
  rss: IconRss,
  school: IconSchool,
  code: IconCode,
  world: IconWorld,
  bulb: IconBulb,
  'brand-telegram': IconBrandTelegram,
  mail: IconMail,
  rocket: IconRocket,
}

const STATUS_TONE_MAP: Record<UygulamaStatus, ExtendedBadgeTone> = {
  aktif: 'emerald',
  gelistiriliyor: 'amber',
  fikir: 'plum',
}

const resolvedIcon = computed<Component>(() => {
  if (!props.app.icon)
    return IconApps
  return ICON_MAP[props.app.icon] ?? IconApps
})

const resolvedStatus = computed<UygulamaStatus>(() => props.app.status ?? 'aktif')
const statusLabel = computed(() => UYGULAMA_STATUSES[resolvedStatus.value].label)
const statusTone = computed<ExtendedBadgeTone>(() => STATUS_TONE_MAP[resolvedStatus.value])

const resolvedPlatforms = computed<UygulamaPlatform[]>(() => {
  return props.app.platforms && props.app.platforms.length > 0
    ? props.app.platforms
    : ['web']
})

const sourcePlatformLabel = computed(() => {
  const sourceLabel = props.app.sourceType === 'official' ? 'Resmi' : 'Öğrenci Yapımı'
  const platformNames = resolvedPlatforms.value.map(
    platform => PLATFORM_LABELS[platform]?.label ?? platform,
  )

  let formattedPlatforms = ''
  if (platformNames.length === 1) {
    formattedPlatforms = platformNames[0] ?? ''
  }
  else if (platformNames.length === 2) {
    formattedPlatforms = `${platformNames[0]} & ${platformNames[1]}`
  }
  else {
    formattedPlatforms = `${platformNames.slice(0, -1).join(', ')} & ${platformNames[platformNames.length - 1]}`
  }

  return `${sourceLabel} · ${formattedPlatforms}`
})

const primaryCtaLabel = computed(() => props.app.ctaLabel?.trim() || 'Aracı Aç')

const ideaContributeTo = computed(() => {
  return `/katki?type=app-suggestion&topic=${encodeURIComponent(props.app.name)}`
})
</script>

<template>
  <article
    class="group flex h-full flex-col justify-between rounded-2xl border border-border-default bg-bg-card p-5 shadow-card transition-all duration-150 hover:border-brand-sky-strong hover:shadow-md"
  >
    <div>
      <!-- Top Row: Icon + Title + Status -->
      <div class="flex items-start justify-between gap-3">
        <div class="flex min-w-0 items-start gap-3.5">
          <div
            :class="[
              'flex size-11 shrink-0 items-center justify-center rounded-xl border transition-colors',
              app.sourceType === 'official'
                ? 'border-brand-primary-subtle bg-brand-primary-soft text-brand-primary'
                : 'border-brand-sky bg-brand-sky-soft text-brand-primary',
            ]"
            aria-hidden="true"
          >
            <component :is="resolvedIcon" class="size-5.5" :stroke="1.8" />
          </div>

          <div class="min-w-0">
            <h2 class="text-base font-semibold leading-snug text-text-primary transition-colors group-hover:text-brand-primary">
              {{ app.name }}
            </h2>
            <p class="mt-0.5 text-xs text-text-muted">
              Geliştirici: {{ app.developer }}
            </p>
          </div>
        </div>

        <SharedCategoryBadge
          :label="statusLabel"
          :tone="statusTone"
          size="md"
          dot
        />
      </div>

      <!-- Description -->
      <p class="mt-4 text-sm leading-relaxed text-text-body">
        {{ app.description }}
      </p>

      <!-- Source/Platform & Optional Badge Pills -->
      <div class="mt-4 flex flex-wrap items-center gap-2">
        <span
          class="inline-flex items-center gap-1.5 rounded-full border border-border-default bg-bg-subtle px-2.5 py-0.5 text-xs font-medium text-text-secondary"
        >
          <IconShieldCheck
            v-if="app.sourceType === 'official'"
            class="size-3.5 shrink-0 text-brand-primary"
            :stroke="2"
            aria-hidden="true"
          />
          <IconCode
            v-else
            class="size-3.5 shrink-0 text-brand-teal"
            :stroke="2"
            aria-hidden="true"
          />
          <span>{{ sourcePlatformLabel }}</span>
        </span>

        <span
          v-if="app.badgeText"
          class="inline-flex items-center rounded-full border border-brand-teal/20 bg-brand-teal-soft px-2.5 py-0.5 text-xs font-medium text-brand-teal-hover"
        >
          {{ app.badgeText }}
        </span>
      </div>
    </div>

    <!-- Footer Actions -->
    <div class="mt-5 flex flex-wrap items-center gap-2.5 border-t border-border-subtle pt-4">
      <a
        v-if="app.url"
        :href="app.url"
        target="_blank"
        rel="noopener noreferrer"
        :class="[
          'inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40',
          resolvedStatus === 'aktif'
            ? 'bg-brand-primary text-white hover:bg-brand-primary-hover'
            : 'border border-brand-primary-subtle bg-brand-primary-soft text-brand-primary hover:bg-brand-sky-soft',
        ]"
      >
        <span>{{ primaryCtaLabel }}</span>
        <IconArrowUpRight class="size-4 shrink-0" :stroke="2" aria-hidden="true" />
      </a>

      <NuxtLink
        v-else-if="resolvedStatus === 'fikir'"
        :to="ideaContributeTo"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
      >
        <IconBulb class="size-4 shrink-0" :stroke="2" aria-hidden="true" />
        <span>Bu Fikre Katkı Sağla</span>
        <IconArrowRight class="size-3.5 shrink-0" :stroke="2" aria-hidden="true" />
      </NuxtLink>

      <NuxtLink
        v-else-if="!app.repoUrl"
        :to="ideaContributeTo"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-brand-primary-subtle bg-brand-primary-soft px-3.5 text-sm font-medium text-brand-primary transition-colors hover:bg-brand-sky-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
      >
        <span>Katkı Sağla</span>
        <IconArrowRight class="size-3.5 shrink-0" :stroke="2" aria-hidden="true" />
      </NuxtLink>

      <a
        v-if="app.repoUrl"
        :href="app.repoUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-bg-card px-3.5 text-sm font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-bg-subtle hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
      >
        <IconBrandGithub class="size-4 shrink-0" :stroke="1.9" aria-hidden="true" />
        <span>GitHub</span>
        <IconArrowUpRight class="size-3.5 shrink-0 opacity-70" :stroke="2" aria-hidden="true" />
      </a>
    </div>
  </article>
</template>
