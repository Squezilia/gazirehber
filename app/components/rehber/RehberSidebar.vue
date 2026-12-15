<script setup lang="ts">
import {
  IconArrowLeft,
  IconBuilding,
  IconCompass,
  IconFileText,
  IconMenu2,
  IconSchool,
} from '@tabler/icons-vue'
import type { Component } from 'vue'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet'
import {
  REHBER_CATEGORIES,
  type RehberCategory,
} from '~~/shared/constants/categories'

export interface RehberSidebarItem {
  path: string
  title: string
  category: RehberCategory
}

const props = defineProps<{
  guides: RehberSidebarItem[]
  currentPath: string
  currentCategory?: RehberCategory
}>()

const mobileOpen = ref(false)
const route = useRoute()

const CATEGORY_ORDER: RehberCategory[] = [
  'yeni-baslayanlar',
  'burokrasi',
  'kampus',
  'akademik',
]

const CATEGORY_ICONS: Record<RehberCategory, Component> = {
  'yeni-baslayanlar': IconCompass,
  burokrasi: IconFileText,
  kampus: IconBuilding,
  akademik: IconSchool,
}

const groupedGuides = computed(() => {
  return CATEGORY_ORDER
    .map((key) => {
      const items = props.guides
        .filter(item => item.category === key)
        .sort((a, b) => a.title.localeCompare(b.title, 'tr'))
      return {
        key,
        meta: REHBER_CATEGORIES[key],
        icon: CATEGORY_ICONS[key],
        items,
      }
    })
    .filter(group => group.items.length > 0)
})

const activeCategoryLabel = computed(() => {
  if (!props.currentCategory)
    return 'Tüm Rehberler'
  return REHBER_CATEGORIES[props.currentCategory]?.label ?? 'Rehberler'
})

function isActiveGuide(path: string): boolean {
  return path.replace(/\/+$/, '') === props.currentPath.replace(/\/+$/, '')
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
  },
)
</script>

<template>
  <!-- Mobile Sidebar Trigger -->
  <div class="mb-5 lg:hidden">
    <button
      type="button"
      :aria-expanded="mobileOpen"
      aria-controls="rehber-mobile-sidebar"
      class="flex w-full items-center justify-between gap-3 rounded-xl border border-border-default bg-bg-subtle px-3.5 py-2.5 text-left transition-colors hover:border-brand-primary/40 hover:bg-bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
      @click="mobileOpen = true"
    >
      <span class="flex min-w-0 items-center gap-2.5">
        <span class="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border-default bg-bg-card text-brand-primary dark:text-brand-sky">
          <IconMenu2 class="size-4" :stroke="2" aria-hidden="true" />
        </span>
        <span class="min-w-0">
          <span class="block text-xs font-semibold text-text-primary">
            Rehber Menüsü
          </span>
          <span class="block truncate text-[11px] text-text-muted">
            {{ activeCategoryLabel }} · {{ guides.length }} rehber
          </span>
        </span>
      </span>

      <span class="shrink-0 rounded-md border border-border-default bg-bg-card px-2 py-1 text-[11px] font-medium text-brand-primary dark:text-brand-sky">
        Listeyi Aç
      </span>
    </button>

    <Sheet v-model:open="mobileOpen">
      <SheetContent
        id="rehber-mobile-sidebar"
        side="left"
        class="flex w-[86vw] max-w-xs flex-col gap-0 border-r border-border-default bg-bg-card p-0"
      >
        <SheetHeader class="border-b border-border-default px-5 py-4 text-left">
          <SheetTitle class="text-sm font-bold text-brand-primary">
            Rehber Dizini
          </SheetTitle>
          <SheetDescription class="text-xs text-text-muted">
            Kategorilere göre tüm Gazi Üniversitesi rehberleri
          </SheetDescription>
        </SheetHeader>

        <div class="flex-1 overflow-y-auto px-4 py-4">
          <NuxtLink
            to="/rehber"
            class="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline"
            @click="mobileOpen = false"
          >
            <IconArrowLeft class="size-3.5" :stroke="2" aria-hidden="true" />
            <span>Tüm Rehberlere Dön</span>
          </NuxtLink>

          <nav aria-label="Rehber kategorileri" class="space-y-5">
            <div v-for="group in groupedGuides" :key="group.key">
              <NuxtLink
                :to="`/rehber?category=${group.key}`"
                class="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold tracking-wider text-text-muted uppercase transition-colors hover:text-brand-primary"
                @click="mobileOpen = false"
              >
                <component :is="group.icon" class="size-3.5 text-brand-primary" :stroke="2" aria-hidden="true" />
                <span>{{ group.meta.label }}</span>
              </NuxtLink>

              <ul class="space-y-0.5">
                <li v-for="item in group.items" :key="item.path">
                  <NuxtLink
                    :to="item.path"
                    :aria-current="isActiveGuide(item.path) ? 'page' : undefined"
                    :class="[
                      'block rounded-lg px-2.5 py-2 text-sm leading-snug transition-colors',
                      isActiveGuide(item.path)
                        ? 'bg-brand-primary-soft font-semibold text-brand-primary'
                        : 'text-text-secondary hover:bg-bg-subtle hover:text-brand-primary',
                    ]"
                    @click="mobileOpen = false"
                  >
                    {{ item.title }}
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  </div>

  <!-- Desktop Sticky Left Rail -->
  <aside
    aria-label="Rehber dizini"
    class="hidden lg:block"
  >
    <div class="sticky top-22 max-h-[calc(100vh-6.5rem)] overflow-y-auto pr-2">
      <NuxtLink
        to="/rehber"
        class="mb-5 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-text-muted transition-colors hover:bg-bg-subtle hover:text-brand-primary"
      >
        <IconArrowLeft class="size-3.5" :stroke="2" aria-hidden="true" />
        <span>Tüm Rehberler</span>
      </NuxtLink>

      <nav class="space-y-6">
        <div v-for="group in groupedGuides" :key="group.key">
          <NuxtLink
            :to="`/rehber?category=${group.key}`"
            class="mb-2 flex items-center gap-1.5 px-2 text-[11px] font-semibold tracking-wider text-text-muted uppercase transition-colors hover:text-brand-primary"
          >
            <component :is="group.icon" class="size-3.5 text-brand-primary" :stroke="2" aria-hidden="true" />
            <span>{{ group.meta.label }}</span>
          </NuxtLink>

          <ul class="space-y-0.5 border-l border-border-default pl-2">
            <li v-for="item in group.items" :key="item.path">
              <NuxtLink
                :to="item.path"
                :aria-current="isActiveGuide(item.path) ? 'page' : undefined"
                :class="[
                  'block rounded-lg px-2.5 py-1.5 text-[13px] leading-snug transition-colors',
                  isActiveGuide(item.path)
                    ? 'bg-brand-primary-soft font-semibold text-brand-primary'
                    : 'text-text-secondary hover:bg-bg-subtle hover:text-brand-primary',
                ]"
              >
                {{ item.title }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  </aside>
</template>
