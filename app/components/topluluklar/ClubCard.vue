<script setup lang="ts">
import type { TopluluklarCollectionItem } from '@nuxt/content'
import type { Component } from 'vue'
import {
  IconArrowRight,
  IconBrandDiscord,
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandWhatsapp,
  IconMapPin,
  IconUsers,
  IconWorld,
} from '@tabler/icons-vue'

const props = defineProps<{
  club: TopluluklarCollectionItem
  slug: string
}>()

const isActive = computed(() => props.club.isActive !== false)

const monogram = computed(() => {
  if (props.club.shortCode?.trim())
    return props.club.shortCode.trim().toLocaleUpperCase('tr-TR')

  const words = props.club.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (words.length >= 2)
    return `${words[0]?.[0] ?? ''}${words[1]?.[0] ?? ''}`.toLocaleUpperCase('tr-TR')

  return props.club.name.trim().slice(0, 2).toLocaleUpperCase('tr-TR')
})

interface SocialLinkItem {
  key: string
  label: string
  url: string
  icon: Component
}

const SOCIAL_META: Array<{ key: keyof NonNullable<TopluluklarCollectionItem['links']>, label: string, icon: Component }> = [
  { key: 'whatsapp', label: 'WhatsApp', icon: IconBrandWhatsapp },
  { key: 'discord', label: 'Discord', icon: IconBrandDiscord },
  { key: 'instagram', label: 'Instagram', icon: IconBrandInstagram },
  { key: 'github', label: 'GitHub', icon: IconBrandGithub },
  { key: 'website', label: 'Web Sitesi', icon: IconWorld },
  { key: 'linkedin', label: 'LinkedIn', icon: IconBrandLinkedin },
]

const socialLinks = computed<SocialLinkItem[]>(() => {
  const links = props.club.links
  if (!links)
    return []

  return SOCIAL_META
    .filter(meta => Boolean(links[meta.key]))
    .map(meta => ({
      key: meta.key,
      label: meta.label,
      url: links[meta.key] as string,
      icon: meta.icon,
    }))
})
</script>

<template>
  <article
    class="group relative flex flex-col justify-between rounded-xl border border-border-default bg-bg-card p-5 transition-all duration-150 hover:border-brand-primary/40 hover:shadow-card"
  >
    <div>
      <!-- Top Row: Monogram + Category & Status -->
      <div class="flex items-start justify-between gap-3">
        <div
          class="flex size-11 shrink-0 items-center justify-center rounded-xl border border-brand-primary-subtle bg-brand-primary-soft font-mono text-sm font-bold tracking-tight text-brand-primary"
          aria-hidden="true"
        >
          {{ monogram }}
        </div>

        <div class="flex flex-wrap items-center justify-end gap-1.5">
          <SharedCategoryBadge
            :label="club.category"
            tone="sky"
            size="sm"
          />
          <SharedCategoryBadge
            :label="isActive ? 'Aktif' : 'Pasif'"
            :tone="isActive ? 'emerald' : 'slate'"
            size="sm"
            :dot="true"
          />
        </div>
      </div>

      <!-- Title (stretched link over card) & Description -->
      <h3 class="mt-4 text-base font-semibold tracking-tight text-text-primary transition-colors group-hover:text-brand-primary">
        <NuxtLink
          :to="`/topluluklar/${slug}`"
          class="focus-visible:outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-brand-primary/40"
        >
          {{ club.name }}
        </NuxtLink>
      </h3>

      <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-text-body">
        {{ club.description }}
      </p>

      <!-- Optional Campus & Member Count -->
      <div
        v-if="club.campus || club.memberCount"
        class="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-muted"
      >
        <span v-if="club.campus" class="inline-flex items-center gap-1">
          <IconMapPin class="size-3.5 shrink-0 text-text-subtle" :stroke="1.9" aria-hidden="true" />
          <span class="truncate">{{ club.campus }}</span>
        </span>
        <span v-if="club.memberCount" class="inline-flex items-center gap-1">
          <IconUsers class="size-3.5 shrink-0 text-text-subtle" :stroke="1.9" aria-hidden="true" />
          <span>{{ club.memberCount }} üye</span>
        </span>
      </div>
    </div>

    <!-- Footer: Social Icons + Detail Link -->
    <div class="mt-5 flex items-center justify-between gap-3 border-t border-border-subtle pt-3.5">
      <div
        v-if="socialLinks.length > 0"
        class="relative z-10 flex flex-wrap items-center gap-1"
      >
        <a
          v-for="link in socialLinks"
          :key="link.key"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          :title="`${club.name} · ${link.label}`"
          :aria-label="`${club.name} ${link.label} bağlantısı (yeni sekmede açılır)`"
          class="inline-flex size-8 items-center justify-center rounded-lg border border-transparent text-text-muted transition-colors hover:border-border-default hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
          @click.stop
        >
          <component :is="link.icon" class="size-4" :stroke="1.85" aria-hidden="true" />
        </a>
      </div>
      <span v-else class="text-xs text-text-subtle">
        Detaylı bilgi
      </span>

      <span
        class="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-primary transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      >
        <span>Detaylar</span>
        <IconArrowRight class="size-3.5" :stroke="2.2" />
      </span>
    </div>
  </article>
</template>
