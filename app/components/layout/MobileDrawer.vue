<script setup lang="ts">
import {
  IconApps,
  IconBook,
  IconBrandGithub,
  IconChevronRight,
  IconFileText,
  IconLink,
  IconMessageReport,
  IconSearch,
  IconUsers,
} from '@tabler/icons-vue'
import GaziLogo from '~/components/layout/GaziLogo.vue'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet'

const open = defineModel<boolean>('open', { default: false })

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const { open: openSearch } = useGlobalSearch()

const githubRepo = computed(() => runtimeConfig.public.githubRepo || 'Squezilia/gazirehber')
const githubUrl = computed(() => `https://github.com/${githubRepo.value}`)

const NAV_ITEMS = [
  { label: 'Rehberler', description: 'Dilekçe, mazeret, OBS ve kampüs', to: '/rehber', icon: IconBook },
  { label: 'Topluluklar', description: 'Öğrenci kulüpleri ve etkinlikler', to: '/topluluklar', icon: IconUsers },
  { label: 'Bağlantılar', description: 'Resmi üniversite portalları', to: '/baglantilar', icon: IconLink },
  { label: 'Uygulamalar', description: 'Öğrenci araçları ve proje fikirleri', to: '/uygulamalar', icon: IconApps },
] as const

function isActive(path: string): boolean {
  return route.path === path || route.path.startsWith(`${path}/`)
}

function handleOpenSearch() {
  open.value = false
  nextTick(() => {
    openSearch()
  })
}

watch(
  () => route.fullPath,
  () => {
    open.value = false
  },
)
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent
      side="right"
      class="flex w-[86vw] max-w-xs flex-col gap-0 border-l border-border-default bg-bg-card p-0"
    >
      <SheetHeader class="border-b border-border-default px-5 py-4 text-left">
        <SheetTitle class="sr-only">
          Gazi Rehber Gezinme Menüsü
        </SheetTitle>
        <SheetDescription class="sr-only">
          Gazi Rehber sayfaları arasında geçiş yapın veya arama açın.
        </SheetDescription>
        <NuxtLink to="/" class="inline-flex w-fit items-center" @click="open = false">
          <GaziLogo />
        </NuxtLink>
      </SheetHeader>

      <div class="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-5">
        <!-- Quick Search Button -->
        <button
          type="button"
          class="flex h-10 w-full items-center gap-2.5 rounded-xl border border-border-default bg-bg-subtle px-3.5 text-sm text-text-muted transition-colors hover:border-brand-primary/40 hover:bg-bg-card hover:text-text-primary"
          @click="handleOpenSearch"
        >
          <IconSearch class="size-4 shrink-0 text-brand-primary dark:text-brand-sky" :stroke="2" aria-hidden="true" />
          <span>Rehberlerde ara...</span>
        </button>

        <!-- Primary Routes -->
        <nav aria-label="Mobil ana gezinme" class="flex flex-col gap-1">
          <NuxtLink
            v-for="item in NAV_ITEMS"
            :key="item.to"
            :to="item.to"
            :class="[
              'flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors',
              isActive(item.to)
                ? 'bg-brand-primary-soft text-brand-primary dark:text-brand-sky'
                : 'text-text-primary hover:bg-bg-subtle',
            ]"
            @click="open = false"
          >
            <span class="flex min-w-0 items-center gap-3">
              <span
                :class="[
                  'flex size-8 shrink-0 items-center justify-center rounded-lg border',
                  isActive(item.to)
                    ? 'border-brand-primary/20 bg-bg-card text-brand-primary dark:text-brand-sky'
                    : 'border-border-default bg-bg-subtle text-text-muted',
                ]"
                aria-hidden="true"
              >
                <component :is="item.icon" class="size-4" :stroke="1.9" />
              </span>
              <span class="min-w-0">
                <span class="block text-sm font-semibold leading-tight">
                  {{ item.label }}
                </span>
                <span class="mt-0.5 block truncate text-xs text-text-muted">
                  {{ item.description }}
                </span>
              </span>
            </span>
            <IconChevronRight class="size-4 shrink-0 text-text-subtle" :stroke="1.9" aria-hidden="true" />
          </NuxtLink>
        </nav>

        <!-- Contribution CTA -->
        <div class="border-t border-border-default pt-4">
          <NuxtLink
            to="/katki"
            class="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover"
            @click="open = false"
          >
            <IconMessageReport class="size-4" :stroke="2" aria-hidden="true" />
            <span>Bilgi Güncelle / Hata Bildir</span>
          </NuxtLink>
        </div>
      </div>

      <!-- Footer Links -->
      <div class="flex items-center justify-between border-t border-border-default bg-bg-subtle px-5 py-3.5 text-xs text-text-muted">
        <a
          href="/llms.txt"
          class="inline-flex items-center gap-1.5 font-mono transition-colors hover:text-brand-primary"
        >
          <IconFileText class="size-3.5" :stroke="1.9" aria-hidden="true" />
          <span>llms.txt</span>
        </a>
        <a
          :href="githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-brand-primary"
        >
          <IconBrandGithub class="size-4" :stroke="1.9" aria-hidden="true" />
          <span>GitHub</span>
        </a>
      </div>
    </SheetContent>
  </Sheet>
</template>
