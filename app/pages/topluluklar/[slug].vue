<script setup lang="ts">
import type { TopluluklarCollectionItem } from '@nuxt/content'
import type { Component } from 'vue'
import {
  IconArrowLeft,
  IconBrandDiscord,
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandWhatsapp,
  IconCalendar,
  IconChevronRight,
  IconCircleCheck,
  IconClock,
  IconExternalLink,
  IconInfoCircle,
  IconMapPin,
  IconTag,
  IconUsers,
  IconWorld,
} from '@tabler/icons-vue'

const route = useRoute()

const slug = computed(() => {
  const param = route.params.slug
  return Array.isArray(param) ? (param[0] ?? '') : (param ?? '')
})

function getClubSlug(item: Pick<TopluluklarCollectionItem, 'stem' | 'id'>): string {
  const raw = item.stem || item.id || ''
  return raw.replace(/^topluluklar\//, '').replace(/\.ya?ml$/i, '').split('/').pop() || raw
}

const { data: clubs } = await useAsyncData('topluluklar', () =>
  queryCollection('topluluklar').all(),
)

const club = computed(() =>
  (clubs.value ?? []).find(item => getClubSlug(item) === slug.value),
)

if (!club.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Not Found',
    message: 'Topluluk bulunamadı',
    fatal: true,
  })
}

watch(club, (nextClub) => {
  if (!nextClub) {
    showError(createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Topluluk bulunamadı',
      fatal: true,
    }))
  }
})

useSeoMeta({
  title: () => `${club.value?.name ?? 'Topluluk'} · Öğrenci Toplulukları · Gazi Rehber`,
  description: () => club.value?.description ?? 'Gazi Üniversitesi öğrenci topluluğu detay sayfası.',
  ogTitle: () => `${club.value?.name ?? 'Topluluk'} · Gazi Rehber`,
  ogDescription: () => club.value?.description ?? 'Gazi Üniversitesi öğrenci topluluğu detay sayfası.',
})

const isActive = computed(() => club.value?.isActive !== false)

const monogram = computed(() => {
  const current = club.value
  if (!current)
    return ''

  if (current.shortCode?.trim())
    return current.shortCode.trim().toLocaleUpperCase('tr-TR')

  const words = current.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (words.length >= 2)
    return `${words[0]?.[0] ?? ''}${words[1]?.[0] ?? ''}`.toLocaleUpperCase('tr-TR')

  return current.name.trim().slice(0, 2).toLocaleUpperCase('tr-TR')
})

interface SocialChannel {
  key: string
  label: string
  url: string
  icon: Component
}

const CHANNEL_ORDER: Array<{ key: keyof NonNullable<TopluluklarCollectionItem['links']>, label: string, icon: Component }> = [
  { key: 'whatsapp', label: 'WhatsApp', icon: IconBrandWhatsapp },
  { key: 'discord', label: 'Discord', icon: IconBrandDiscord },
  { key: 'instagram', label: 'Instagram', icon: IconBrandInstagram },
  { key: 'github', label: 'GitHub', icon: IconBrandGithub },
  { key: 'website', label: 'Web Sitesi', icon: IconWorld },
  { key: 'linkedin', label: 'LinkedIn', icon: IconBrandLinkedin },
]

const channels = computed<SocialChannel[]>(() => {
  const links = club.value?.links
  if (!links)
    return []

  return CHANNEL_ORDER
    .filter(item => Boolean(links[item.key]))
    .map(item => ({
      key: item.key,
      label: item.label,
      url: links[item.key] as string,
      icon: item.icon,
    }))
})

type EventStatus = 'upcoming' | 'registration-open' | 'completed'

const EVENT_STATUS_META: Record<EventStatus, { label: string, tone: 'sky' | 'emerald' | 'slate' }> = {
  upcoming: { label: 'Yaklaşıyor', tone: 'sky' },
  'registration-open': { label: 'Kayıt Açık', tone: 'emerald' },
  completed: { label: 'Tamamlandı', tone: 'slate' },
}

function getEventStatusMeta(status?: string) {
  if (status === 'registration-open' || status === 'completed' || status === 'upcoming')
    return EVENT_STATUS_META[status]
  return EVENT_STATUS_META.upcoming
}

const sortedEvents = computed(() => {
  const events = club.value?.events ?? []
  return [...events].sort((a, b) => b.date.localeCompare(a.date))
})

function formatTurkishDate(value?: string): string {
  if (!value)
    return ''
  const parsed = new Date(`${value}T00:00:00`)
  if (Number.isNaN(parsed.getTime()))
    return value
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed)
}

const hasMetadata = computed(() =>
  Boolean(club.value?.meetingSchedule || club.value?.campus || club.value?.verifiedAt),
)

const hasMainContent = computed(() =>
  Boolean(
    club.value?.about
    || (club.value?.tags && club.value.tags.length > 0)
    || sortedEvents.value.length > 0,
  ),
)

const updateProposalUrl = computed(() =>
  `/katki?type=info-suggestion&topic=${encodeURIComponent(club.value?.name ?? slug.value)}`,
)
</script>

<template>
  <div v-if="club" class="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
    <!-- Top Bar: Back Link & Breadcrumb -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <NuxtLink
        to="/topluluklar"
        class="inline-flex items-center gap-1.5 rounded-lg border border-border-default bg-bg-card px-3 py-1.5 text-xs font-semibold text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40 sm:text-sm"
      >
        <IconArrowLeft class="size-4" :stroke="2" aria-hidden="true" />
        <span>Tüm topluluklara dön</span>
      </NuxtLink>

      <nav aria-label="Sayfa konumu" class="flex flex-wrap items-center gap-1.5 text-xs font-medium text-text-muted sm:text-sm">
        <NuxtLink
          to="/topluluklar"
          class="transition-colors hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
        >
          Topluluklar
        </NuxtLink>
        <IconChevronRight class="size-3.5 text-text-subtle" :stroke="2" aria-hidden="true" />
        <NuxtLink
          :to="`/topluluklar?category=${encodeURIComponent(club.category)}`"
          class="transition-colors hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
        >
          {{ club.category }}
        </NuxtLink>
        <IconChevronRight class="size-3.5 text-text-subtle" :stroke="2" aria-hidden="true" />
        <span class="truncate text-text-primary">{{ club.name }}</span>
      </nav>
    </div>

    <!-- Club Header Card -->
    <header class="mt-5 rounded-2xl border border-border-default bg-bg-subtle/60 p-6 sm:p-8">
      <div class="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div
          class="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-brand-primary-subtle bg-brand-primary-soft font-mono text-xl font-bold tracking-tight text-brand-primary dark:text-brand-sky sm:size-18"
          aria-hidden="true"
        >
          {{ monogram }}
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <SharedCategoryBadge
              :label="club.category"
              tone="sky"
              size="md"
            />
            <SharedCategoryBadge
              :label="isActive ? 'Aktif' : 'Pasif'"
              :tone="isActive ? 'emerald' : 'slate'"
              size="md"
              :dot="true"
            />
            <span
              v-if="club.verifiedTerm"
              class="inline-flex items-center gap-1 rounded-full border border-border-default bg-bg-card px-2.5 py-1 text-xs font-medium text-text-secondary"
            >
              <IconCircleCheck class="size-3.5 text-status-success" :stroke="2" aria-hidden="true" />
              <span>{{ club.verifiedTerm }} Doğrulandı</span>
            </span>
            <span
              v-if="club.memberCount"
              class="inline-flex items-center gap-1 rounded-full border border-border-default bg-bg-card px-2.5 py-1 text-xs font-medium text-text-secondary"
            >
              <IconUsers class="size-3.5 text-brand-primary dark:text-brand-sky" :stroke="2" aria-hidden="true" />
              <span>{{ club.memberCount }} üye</span>
            </span>
          </div>

          <h1 class="mt-3 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            {{ club.name }}
          </h1>

          <p class="mt-2.5 max-w-3xl text-sm leading-relaxed text-text-body sm:text-base">
            {{ club.description }}
          </p>
        </div>
      </div>
    </header>

    <!-- Main 2-Column Content -->
    <div class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
      <!-- Left / Main Column (open editorial flow without card wrappers) -->
      <div class="divide-y divide-border-subtle lg:col-span-8">
        <!-- About -->
        <section v-if="club.about" class="pb-7 first:pt-0 not-first:pt-7">
          <h2 class="text-lg font-semibold tracking-tight text-text-primary">
            Topluluk Hakkında
          </h2>
          <p class="mt-3 text-sm leading-7 whitespace-pre-line text-text-body sm:text-[15px]">
            {{ club.about }}
          </p>
        </section>

        <!-- Tags / Interests -->
        <section v-if="club.tags && club.tags.length > 0" class="pb-7 first:pt-0 not-first:pt-7">
          <div class="flex items-center gap-2">
            <IconTag class="size-4 text-brand-primary dark:text-brand-sky" :stroke="2" aria-hidden="true" />
            <h2 class="text-lg font-semibold tracking-tight text-text-primary">
              İlgi Alanları
            </h2>
          </div>

          <div class="mt-3.5 flex flex-wrap gap-2">
            <span
              v-for="tag in club.tags"
              :key="tag"
              class="inline-flex items-center rounded-full border border-border-default bg-bg-subtle px-3 py-1 font-mono text-xs font-medium text-text-secondary"
            >
              #{{ tag }}
            </span>
          </div>
        </section>

        <!-- Events -->
        <section v-if="sortedEvents.length > 0" class="pb-7 first:pt-0 not-first:pt-7">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <IconCalendar class="size-4 text-brand-primary dark:text-brand-sky" :stroke="2" aria-hidden="true" />
              <h2 class="text-lg font-semibold tracking-tight text-text-primary">
                Yaklaşan & Son Etkinlikler
              </h2>
            </div>
            <span class="font-mono text-xs text-text-muted">
              {{ sortedEvents.length }} etkinlik
            </span>
          </div>

          <div class="mt-4 divide-y divide-border-subtle">
            <article
              v-for="(eventItem, idx) in sortedEvents"
              :key="`${eventItem.date}-${eventItem.title}-${idx}`"
              class="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                  <span class="inline-flex items-center gap-1 font-medium text-brand-primary dark:text-brand-sky">
                    <IconCalendar class="size-3.5" :stroke="2" aria-hidden="true" />
                    <time :datetime="eventItem.date">{{ formatTurkishDate(eventItem.date) }}</time>
                  </span>
                </div>

                <h3 class="mt-1 text-sm font-semibold text-text-primary sm:text-base">
                  {{ eventItem.title }}
                </h3>

                <p class="mt-1 inline-flex items-center gap-1.5 text-xs text-text-body sm:text-sm">
                  <IconMapPin class="size-3.5 shrink-0 text-text-subtle" :stroke="1.9" aria-hidden="true" />
                  <span>{{ eventItem.location }}</span>
                </p>
              </div>

              <SharedCategoryBadge
                :label="getEventStatusMeta(eventItem.status).label"
                :tone="getEventStatusMeta(eventItem.status).tone"
                size="md"
                :dot="true"
                class="self-start sm:self-center"
              />
            </article>
          </div>
        </section>

        <!-- Fallback note when all optional main sections are omitted -->
        <section
          v-if="!hasMainContent"
          class="py-2 text-sm leading-relaxed text-text-muted"
        >
          Bu topluluk için henüz uzun tanıtım, ilgi alanı veya etkinlik takvimi eklenmemiştir. Sağdaki kanallardan toplulukla iletişime geçebilir veya güncelleme önerebilirsiniz.
        </section>
      </div>

      <!-- Right Sidebar -->
      <aside class="space-y-5 lg:col-span-4">
        <!-- Communication & Participation Channels -->
        <section class="rounded-xl border border-border-default bg-bg-card p-5">
          <h2 class="text-base font-semibold tracking-tight text-text-primary">
            İletişim & Katılım Kanalları
          </h2>

          <div v-if="channels.length > 0" class="mt-3.5 space-y-2">
            <a
              v-for="channel in channels"
              :key="channel.key"
              :href="channel.url"
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center justify-between gap-3 rounded-lg border border-border-default bg-bg-subtle/60 px-3.5 py-2.5 text-sm font-medium text-text-primary transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
            >
              <span class="inline-flex items-center gap-2.5">
                <component :is="channel.icon" class="size-4.5 text-brand-primary dark:text-brand-sky" :stroke="1.9" aria-hidden="true" />
                <span>{{ channel.label }}</span>
              </span>
              <IconExternalLink class="size-4 text-text-subtle" :stroke="1.9" aria-hidden="true" />
            </a>
          </div>

          <p v-else class="mt-3 text-sm text-text-muted">
            Henüz doğrulanmış iletişim kanalı eklenmemiş.
          </p>
        </section>

        <!-- Info Metadata Card -->
        <section
          v-if="hasMetadata"
          class="rounded-xl border border-border-default bg-bg-card p-5"
        >
          <h2 class="text-base font-semibold tracking-tight text-text-primary">
            Topluluk Bilgileri
          </h2>

          <dl class="mt-3.5 space-y-3 text-sm">
            <div v-if="club.meetingSchedule" class="flex items-start gap-2.5">
              <IconClock class="mt-0.5 size-4 shrink-0 text-text-subtle" :stroke="1.9" aria-hidden="true" />
              <div>
                <dt class="text-xs font-medium text-text-muted">Toplantı Zamanı</dt>
                <dd class="font-medium text-text-primary">{{ club.meetingSchedule }}</dd>
              </div>
            </div>

            <div v-if="club.campus" class="flex items-start gap-2.5">
              <IconMapPin class="mt-0.5 size-4 shrink-0 text-text-subtle" :stroke="1.9" aria-hidden="true" />
              <div>
                <dt class="text-xs font-medium text-text-muted">Kampüs / Konum</dt>
                <dd class="font-medium text-text-primary">{{ club.campus }}</dd>
              </div>
            </div>

            <div v-if="club.verifiedAt" class="flex items-start gap-2.5">
              <IconCircleCheck class="mt-0.5 size-4 shrink-0 text-status-success" :stroke="1.9" aria-hidden="true" />
              <div>
                <dt class="text-xs font-medium text-text-muted">Son Doğrulama</dt>
                <dd class="font-medium text-text-primary">{{ formatTurkishDate(club.verifiedAt) }}</dd>
              </div>
            </div>
          </dl>
        </section>

        <!-- Outdated Info CTA -->
        <section class="rounded-xl border border-brand-primary-subtle bg-brand-primary-soft/70 p-5">
          <div class="flex items-start gap-2.5">
            <IconInfoCircle class="mt-0.5 size-4.5 shrink-0 text-brand-primary dark:text-brand-sky" :stroke="2" aria-hidden="true" />
            <div>
              <h2 class="text-sm font-semibold text-text-primary">
                Bilgi Eski mi?
              </h2>
              <p class="mt-1 text-xs leading-relaxed text-text-body">
                Bağlantılar, toplantı saati veya aktiflik durumu değiştiyse birkaç saniyede güncelleme önerebilirsiniz.
              </p>
              <NuxtLink
                :to="updateProposalUrl"
                class="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
              >
                <span>Güncelleme Öner</span>
              </NuxtLink>
            </div>
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>
