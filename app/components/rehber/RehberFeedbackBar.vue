<script setup lang="ts">
import {
  IconAlertTriangle,
  IconArrowRight,
  IconBrandGithub,
  IconCheck,
  IconExternalLink,
  IconThumbDown,
  IconThumbUp,
} from '@tabler/icons-vue'
import { Separator } from '~/components/ui/separator'

type FeedbackVote = 'yes' | 'no'

const props = defineProps<{
  path: string
  title: string
  officialUrl?: string
}>()

const runtimeConfig = useRuntimeConfig()
const githubRepo = computed(() => runtimeConfig.public.githubRepo || 'Squezilia/gazirehber')

const normalizedPath = computed(() => props.path.replace(/\/+$/, ''))
const storageKey = computed(() => `gazirehber:feedback:${normalizedPath.value}`)

const editOnGithubUrl = computed(
  () => `https://github.com/${githubRepo.value}/edit/main/content${normalizedPath.value}.md`,
)

const reportErrorUrl = computed(
  () => `/katki?type=error-report&topic=${encodeURIComponent(props.title)}`,
)

const vote = ref<FeedbackVote | null>(null)

function loadSavedVote() {
  if (!import.meta.client)
    return
  try {
    const saved = window.localStorage.getItem(storageKey.value)
    vote.value = saved === 'yes' || saved === 'no' ? saved : null
  }
  catch {
    vote.value = null
  }
}

function submitVote(nextVote: FeedbackVote) {
  vote.value = nextVote
  if (!import.meta.client)
    return
  try {
    window.localStorage.setItem(storageKey.value, nextVote)
  }
  catch {
    // Ignore storage quota or private browsing errors
  }
}

onMounted(() => {
  loadSavedVote()
})

watch(storageKey, () => {
  loadSavedVote()
})
</script>

<template>
  <section
    aria-label="Rehber geri bildirim ve aksiyonlar"
    class="mt-12 rounded-2xl border border-border-default bg-bg-subtle/70 p-5 sm:p-6"
  >
    <!-- Row 1: Helpful Feedback -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p class="text-sm font-semibold text-text-primary">
          Bu rehber işine yaradı mı?
        </p>
        <p class="mt-0.5 text-xs text-text-muted">
          Geri bildirimin rehberleri güncel ve anlaşılır tutmamıza yardımcı olur.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          :aria-pressed="vote === 'yes'"
          :class="[
            'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40',
            vote === 'yes'
              ? 'border-status-success/40 bg-status-success-bg text-status-success'
              : 'border-border-default bg-bg-card text-text-secondary hover:border-brand-primary/40 hover:bg-brand-primary-soft/50 hover:text-brand-primary dark:hover:text-brand-sky',
          ]"
          @click="submitVote('yes')"
        >
          <IconThumbUp class="size-4" :stroke="2" aria-hidden="true" />
          <span>Evet</span>
        </button>

        <button
          type="button"
          :aria-pressed="vote === 'no'"
          :class="[
            'inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40',
            vote === 'no'
              ? 'border-status-warning/40 bg-status-warning-bg text-status-warning'
              : 'border-border-default bg-bg-card text-text-secondary hover:border-border-strong hover:bg-bg-muted/70 hover:text-text-primary',
          ]"
          @click="submitVote('no')"
        >
          <IconThumbDown class="size-4" :stroke="2" aria-hidden="true" />
          <span>Hayır</span>
        </button>
      </div>
    </div>

    <!-- Vote Feedback Prompt -->
    <div
      v-if="vote === 'yes'"
      class="mt-3 flex items-center gap-2 rounded-xl border border-status-success/20 bg-status-success-bg px-3.5 py-2.5 text-xs font-medium text-status-success"
    >
      <IconCheck class="size-4 shrink-0" :stroke="2.2" aria-hidden="true" />
      <span>Geri bildirimin kaydedildi. İşine yaradığına sevindik!</span>
    </div>

    <div
      v-else-if="vote === 'no'"
      class="mt-3 flex flex-col gap-2.5 rounded-xl border border-status-warning/25 bg-status-warning-bg px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p class="text-xs leading-relaxed text-status-warning">
        Eksik, hatalı veya güncelliğini yitirmiş bir bilgi mi fark ettin? Bize hemen bildirebilirsin.
      </p>
      <NuxtLink
        :to="reportErrorUrl"
        class="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-primary-hover"
      >
        <span>Hata veya Eksik Bildir</span>
        <IconArrowRight class="size-3.5" :stroke="2" aria-hidden="true" />
      </NuxtLink>
    </div>

    <Separator class="my-4 bg-border-default" />

    <!-- Row 2: Action Links -->
    <div class="flex flex-wrap items-center gap-2.5">
      <a
        v-if="officialUrl"
        :href="officialUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
      >
        <span>Resmi Kaynağa Git</span>
        <IconExternalLink class="size-3.5" :stroke="2" aria-hidden="true" />
      </a>

      <a
        :href="editOnGithubUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-default bg-bg-card px-3.5 text-xs font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft/50 hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
      >
        <IconBrandGithub class="size-4" :stroke="1.9" aria-hidden="true" />
        <span>Bu sayfayı GitHub'da düzenle</span>
        <IconExternalLink class="size-3.5 opacity-70" :stroke="1.9" aria-hidden="true" />
      </a>

      <NuxtLink
        :to="reportErrorUrl"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-default bg-bg-card px-3.5 text-xs font-medium text-text-secondary transition-colors hover:border-status-danger/35 hover:bg-status-danger-bg/60 hover:text-status-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
      >
        <IconAlertTriangle class="size-3.5" :stroke="2" aria-hidden="true" />
        <span>Hata Bildir</span>
      </NuxtLink>
    </div>
  </section>
</template>
