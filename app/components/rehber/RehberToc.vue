<script setup lang="ts">
import { IconChevronDown, IconList } from '@tabler/icons-vue'

export interface RehberTocLink {
  id: string
  text: string
  depth: number
  children?: RehberTocLink[]
}

const props = withDefaults(
  defineProps<{
    links: RehberTocLink[]
    variant?: 'desktop' | 'mobile'
  }>(),
  {
    variant: 'desktop',
  },
)

const activeId = ref<string>('')
let observer: IntersectionObserver | null = null

const flatIds = computed(() => {
  const ids: string[] = []
  for (const link of props.links) {
    ids.push(link.id)
    if (link.children) {
      for (const child of link.children) {
        ids.push(child.id)
      }
    }
  }
  return ids
})

function setupObserver() {
  if (!import.meta.client || props.variant !== 'desktop')
    return

  observer?.disconnect()
  observer = null

  if (flatIds.value.length === 0)
    return

  activeId.value = flatIds.value[0] ?? ''

  const elements = flatIds.value
    .map(id => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null)

  if (elements.length === 0)
    return

  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

      if (visible[0]?.target.id) {
        activeId.value = visible[0].target.id
      }
    },
    {
      rootMargin: '-88px 0px -65% 0px',
      threshold: [0, 1],
    },
  )

  for (const el of elements) {
    observer.observe(el)
  }
}

onMounted(() => {
  nextTick(() => {
    setupObserver()
  })
})

watch(
  () => props.links,
  () => {
    nextTick(() => {
      setupObserver()
    })
  },
  { deep: true },
)

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <template v-if="links.length > 0">
    <!-- Mobile / Tablet Collapsible TOC -->
    <details
      v-if="variant === 'mobile'"
      class="group mb-7 rounded-xl border border-border-default bg-bg-subtle/75 px-4 py-3 xl:hidden"
    >
      <summary class="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold tracking-wide text-text-primary uppercase [&::-webkit-details-marker]:hidden">
        <span class="inline-flex items-center gap-2">
          <IconList class="size-4 text-brand-primary" :stroke="2" aria-hidden="true" />
          <span>İçindekiler</span>
          <span class="rounded-full bg-bg-card px-2 py-0.5 font-mono text-[11px] font-medium text-text-muted border border-border-default">
            {{ flatIds.length }}
          </span>
        </span>
        <IconChevronDown
          class="size-4 text-text-muted transition-transform duration-150 group-open:rotate-180"
          :stroke="2"
          aria-hidden="true"
        />
      </summary>

      <nav aria-label="Sayfa içi başlıklar" class="mt-3 border-t border-border-default pt-3">
        <ul class="space-y-1.5">
          <li v-for="link in links" :key="link.id">
            <a
              :href="`#${link.id}`"
              class="block py-0.5 text-sm font-medium text-text-secondary transition-colors hover:text-brand-primary"
            >
              {{ link.text }}
            </a>
            <ul v-if="link.children && link.children.length > 0" class="mt-1 space-y-1 border-l border-border-default pl-3">
              <li v-for="child in link.children" :key="child.id">
                <a
                  :href="`#${child.id}`"
                  class="block py-0.5 text-xs text-text-muted transition-colors hover:text-brand-primary"
                >
                  {{ child.text }}
                </a>
              </li>
            </ul>
          </li>
        </ul>
      </nav>
    </details>

    <!-- Desktop Sticky Right TOC -->
    <aside
      v-else
      aria-label="İçindekiler"
      class="hidden xl:block"
    >
      <div class="sticky top-22 max-h-[calc(100vh-6.5rem)] overflow-y-auto">
        <div class="mb-3 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-text-muted uppercase">
          <IconList class="size-3.5 text-brand-primary" :stroke="2" aria-hidden="true" />
          <span>İçindekiler</span>
        </div>

        <nav class="border-l border-border-default">
          <ul class="space-y-1">
            <li v-for="link in links" :key="link.id">
              <a
                :href="`#${link.id}`"
                :class="[
                  '-ml-px block border-l-2 py-1 pl-3 text-[13px] leading-snug transition-colors',
                  activeId === link.id
                    ? 'border-brand-primary font-semibold text-brand-primary'
                    : 'border-transparent text-text-muted hover:border-border-strong hover:text-text-primary',
                ]"
              >
                {{ link.text }}
              </a>

              <ul v-if="link.children && link.children.length > 0" class="mt-0.5 space-y-0.5">
                <li v-for="child in link.children" :key="child.id">
                  <a
                    :href="`#${child.id}`"
                    :class="[
                      '-ml-px block border-l-2 py-1 pl-6 text-xs leading-snug transition-colors',
                      activeId === child.id
                        ? 'border-brand-primary font-semibold text-brand-primary'
                        : 'border-transparent text-text-muted hover:border-border-strong hover:text-text-primary',
                    ]"
                  >
                    {{ child.text }}
                  </a>
                </li>
              </ul>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  </template>
</template>
