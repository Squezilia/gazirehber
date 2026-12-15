<script setup lang="ts">
import {
  IconApps,
  IconArrowDown,
  IconArrowRight,
  IconArrowUp,
  IconBook,
  IconCornerDownLeft,
  IconFileText,
  IconLink,
  IconRotate,
  IconSearch,
  IconSearchOff,
  IconUsers,
  IconX,
} from '@tabler/icons-vue'
import CategoryBadge from '~/components/shared/CategoryBadge.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '~/components/ui/dialog'
import type { GlobalSearchItem } from '~/composables/useGlobalSearch'

const {
  isOpen,
  query,
  isLoading,
  loadError,
  results,
  close,
  toggle,
  clearQuery,
  ensureIndex,
} = useGlobalSearch()

const inputRef = ref<HTMLInputElement | null>(null)
const listRef = ref<HTMLElement | null>(null)
const activeIndex = ref(0)

const QUICK_ROUTES = [
  { label: 'Rehberler', description: 'Akademik ve kampüs rehberleri', to: '/rehber', icon: IconBook },
  { label: 'Topluluklar', description: 'Öğrenci kulüpleri dizini', to: '/topluluklar', icon: IconUsers },
  { label: 'Bağlantılar', description: 'OBS, BYS ve resmi portallar', to: '/baglantilar', icon: IconLink },
  { label: 'Uygulamalar', description: 'Öğrenci araçları ve fikirler', to: '/uygulamalar', icon: IconApps },
] as const

const hasQuery = computed(() => query.value.trim().length > 0)

const suggestTopicUrl = computed(() => {
  const topic = query.value.trim()
  if (!topic)
    return '/katki?type=info-suggestion'
  return `/katki?type=info-suggestion&topic=${encodeURIComponent(topic)}`
})

function formatExcerpt(content: string): string {
  const compact = content.replace(/\s+/g, ' ').trim()
  if (compact.length <= 140)
    return compact
  return `${compact.slice(0, 137).trimEnd()}...`
}

function scrollActiveIntoView() {
  nextTick(() => {
    const el = listRef.value?.querySelector<HTMLElement>(`[data-search-index="${activeIndex.value}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  })
}

async function selectItem(item: GlobalSearchItem) {
  close()
  await navigateTo(item.id)
}

async function navigateQuick(to: string) {
  close()
  await navigateTo(to)
}

function handleInputKeydown(event: KeyboardEvent) {
  const count = results.value.length

  if (event.key === 'ArrowDown') {
    if (count === 0)
      return
    event.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % count
    scrollActiveIntoView()
    return
  }

  if (event.key === 'ArrowUp') {
    if (count === 0)
      return
    event.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + count) % count
    scrollActiveIntoView()
    return
  }

  if (event.key === 'Enter') {
    const selected = results.value[activeIndex.value]
    if (!selected)
      return
    event.preventDefault()
    void selectItem(selected)
    return
  }

  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  }
}

function handleGlobalKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    toggle()
  }
}

watch(isOpen, (open) => {
  if (open) {
    activeIndex.value = 0
    void ensureIndex()
    nextTick(() => {
      inputRef.value?.focus()
      inputRef.value?.select()
    })
  }
})

watch(results, () => {
  activeIndex.value = 0
})

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
})
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent
      :show-close-button="false"
      class="top-[10%] max-w-[calc(100%-1.5rem)] translate-y-0 gap-0 overflow-hidden rounded-2xl border border-border-default bg-bg-card p-0 shadow-modal sm:top-[12%] sm:max-w-xl"
    >
      <DialogTitle class="sr-only">
        Gazi Rehber Arama
      </DialogTitle>
      <DialogDescription class="sr-only">
        Tüm Gazi Üniversitesi rehber başlıkları ve içeriklerinde hızlı arama yapın.
      </DialogDescription>

      <!-- Search Input Bar -->
      <div class="flex items-center gap-3 border-b border-border-default px-4 py-3.5">
        <IconSearch class="size-5 shrink-0 text-brand-primary" :stroke="2" aria-hidden="true" />
        <input
          ref="inputRef"
          v-model="query"
          type="search"
          autocomplete="off"
          spellcheck="false"
          placeholder="Rehberlerde ara... (örn. dilekçe, mazeret, OBS, ulaşım)"
          aria-label="Rehberlerde ara"
          class="w-full bg-transparent text-sm text-text-primary placeholder:text-text-subtle focus:outline-none sm:text-base"
          @keydown="handleInputKeydown"
        >
        <button
          v-if="hasQuery"
          type="button"
          aria-label="Aramayı temizle"
          class="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-bg-muted hover:text-text-primary"
          @click="clearQuery(); inputRef?.focus()"
        >
          <IconX class="size-4" :stroke="2" />
        </button>
        <button
          type="button"
          aria-label="Arama penceresini kapat"
          class="inline-flex shrink-0 items-center rounded-md border border-border-default bg-bg-subtle px-2 py-1 font-mono text-[11px] font-medium text-text-muted transition-colors hover:border-border-strong hover:text-text-primary"
          @click="close()"
        >
          ESC
        </button>
      </div>

      <!-- Results Body -->
      <div
        ref="listRef"
        role="listbox"
        aria-label="Arama sonuçları"
        class="max-h-[60vh] overflow-y-auto p-2"
      >
        <!-- Loading State -->
        <div
          v-if="isLoading"
          class="flex flex-col items-center justify-center gap-2 py-12 text-center"
        >
          <div class="size-6 animate-spin rounded-full border-2 border-brand-primary-subtle border-t-brand-primary" />
          <p class="text-sm text-text-muted">
            Rehber dizini hazırlanıyor...
          </p>
        </div>

        <!-- Error State -->
        <div
          v-else-if="loadError"
          class="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center"
        >
          <p class="text-sm text-status-danger">
            {{ loadError }}
          </p>
          <button
            type="button"
            class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-default bg-bg-card px-3 text-xs font-medium text-text-secondary hover:bg-bg-subtle"
            @click="ensureIndex(true)"
          >
            <IconRotate class="size-3.5" :stroke="2" aria-hidden="true" />
            <span>Tekrar Dene</span>
          </button>
        </div>

        <!-- Results List -->
        <template v-else-if="results.length > 0">
          <div class="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            {{ hasQuery ? `Eşleşen Rehber Bölümleri (${results.length})` : 'Öne Çıkan Rehberler' }}
          </div>

          <button
            v-for="(item, index) in results"
            :key="`${item.id}-${index}`"
            type="button"
            role="option"
            :aria-selected="activeIndex === index"
            :data-search-index="index"
            :class="[
              'group flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
              activeIndex === index
                ? 'bg-brand-primary-soft text-brand-primary'
                : 'text-text-primary hover:bg-bg-subtle',
            ]"
            @mouseenter="activeIndex = index"
            @click="selectItem(item)"
          >
            <div class="flex min-w-0 items-start gap-2.5">
              <div
                :class="[
                  'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border',
                  activeIndex === index
                    ? 'border-brand-primary/20 bg-bg-card text-brand-primary dark:text-brand-sky'
                    : 'border-border-default bg-bg-subtle text-text-muted',
                ]"
                aria-hidden="true"
              >
                <IconFileText class="size-4" :stroke="1.9" />
              </div>

              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="truncate text-sm font-semibold text-text-primary">
                    {{ item.title }}
                  </span>
                  <CategoryBadge
                    v-if="item.category"
                    :category="item.category"
                    collection="rehber"
                  />
                </div>

                <p
                  v-if="item.titles.length > 0"
                  class="mt-0.5 truncate text-xs font-medium text-text-muted"
                >
                  {{ item.titles.join(' › ') }}
                </p>

                <p
                  v-if="item.content"
                  class="mt-1 line-clamp-2 text-xs leading-relaxed text-text-body"
                >
                  {{ formatExcerpt(item.content) }}
                </p>
              </div>
            </div>

            <IconCornerDownLeft
              v-if="activeIndex === index"
              class="mt-1 size-4 shrink-0 text-brand-primary"
              :stroke="2"
              aria-hidden="true"
            />
          </button>
        </template>

        <!-- Zero Search Results State -->
        <div
          v-else-if="hasQuery"
          class="flex flex-col items-center justify-center px-6 py-10 text-center"
        >
          <div class="mb-3 flex size-11 items-center justify-center rounded-full bg-brand-primary-soft text-brand-primary">
            <IconSearchOff class="size-5" :stroke="1.8" aria-hidden="true" />
          </div>
          <p class="text-sm font-semibold text-text-primary">
            "{{ query.trim() }}" için rehberlerde sonuç bulunamadı.
          </p>
          <p class="mt-1 max-w-sm text-xs leading-relaxed text-text-muted">
            Farklı bir anahtar kelime deneyebilir veya aradığınız konunun Gazi Rehber'e eklenmesini önerebilirsiniz.
          </p>
          <button
            type="button"
            class="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 text-xs font-medium text-white transition-colors hover:bg-brand-primary-hover"
            @click="navigateQuick(suggestTopicUrl)"
          >
            <span>Bu Konuyu Öner</span>
            <IconArrowRight class="size-3.5" :stroke="2" aria-hidden="true" />
          </button>
        </div>

        <!-- Empty Query & No Guides Fallback -->
        <div v-else class="p-2">
          <div class="px-2 pb-1.5 text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            Hızlı Geçiş
          </div>
          <div class="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            <button
              v-for="item in QUICK_ROUTES"
              :key="item.to"
              type="button"
              class="flex items-center gap-2.5 rounded-xl border border-border-default bg-bg-subtle/60 px-3 py-2.5 text-left transition-colors hover:border-brand-primary/30 hover:bg-brand-primary-soft/60"
              @click="navigateQuick(item.to)"
            >
              <component :is="item.icon" class="size-4 shrink-0 text-brand-primary" :stroke="1.9" aria-hidden="true" />
              <div class="min-w-0">
                <div class="text-xs font-semibold text-text-primary">
                  {{ item.label }}
                </div>
                <div class="truncate text-[11px] text-text-muted">
                  {{ item.description }}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- Footer Keyboard Hints -->
      <div class="flex items-center justify-between border-t border-border-default bg-bg-subtle px-4 py-2.5 text-[11px] text-text-muted">
        <div class="hidden items-center gap-3 sm:flex">
          <span class="inline-flex items-center gap-1">
            <kbd class="inline-flex size-5 items-center justify-center rounded border border-border-default bg-bg-card text-text-secondary">
              <IconArrowUp class="size-3" :stroke="2" />
            </kbd>
            <kbd class="inline-flex size-5 items-center justify-center rounded border border-border-default bg-bg-card text-text-secondary">
              <IconArrowDown class="size-3" :stroke="2" />
            </kbd>
            <span>gezin</span>
          </span>
          <span class="inline-flex items-center gap-1">
            <kbd class="inline-flex h-5 items-center justify-center rounded border border-border-default bg-bg-card px-1 text-text-secondary">
              <IconCornerDownLeft class="size-3" :stroke="2" />
            </kbd>
            <span>aç</span>
          </span>
        </div>

        <button
          type="button"
          class="inline-flex items-center gap-1 font-medium text-brand-primary hover:underline"
          @click="navigateQuick('/katki')"
        >
          <span>Eksik bilgi mi var? Katkıda bulun</span>
          <IconArrowRight class="size-3" :stroke="2" aria-hidden="true" />
        </button>
      </div>
    </DialogContent>
  </Dialog>
</template>
