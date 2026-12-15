<script setup lang="ts">
import type { Component } from 'vue'
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconBrandGithub,
  IconCheck,
  IconCircleCheck,
  IconExternalLink,
  IconGitPullRequest,
  IconInfoCircle,
  IconLinkOff,
  IconLoader2,
  IconMessagePlus,
  IconRefresh,
  IconRocket,
  IconSend,
} from '@tabler/icons-vue'
import { z } from 'zod'
import { REPORT_TYPE_META } from '~~/shared/constants/categories'
import { REPORT_TYPES, reportSchema, type ReportType } from '~~/shared/schemas/report'

useSeoMeta({
  title: 'Katkıda Bulun & Hata Bildir — Gazi Rehber',
  description: 'Gazi Rehber için hata bildir, yeni rehber bilgisi öner, kırık bağlantı raporla veya öğrenci uygulamanı vitrine gönder. Üyelik gerekmez.',
})

interface ReportSuccessResponse {
  ok: boolean
  issueNumber: number
  issueUrl: string
  remainingDaily?: number
}

interface ReportFieldErrors {
  type?: string
  topic?: string
  description?: string
  contact?: string
}

const REPORT_TYPE_ICONS: Record<ReportType, Component> = {
  'error-report': IconAlertTriangle,
  'info-suggestion': IconInfoCircle,
  'broken-link': IconLinkOff,
  'app-suggestion': IconRocket,
}

const route = useRoute()
const runtimeConfig = useRuntimeConfig()

const githubRepo = computed(() => runtimeConfig.public.githubRepo || 'Squezilia/gazirehber')
const githubRepoUrl = computed(() => `https://github.com/${githubRepo.value}`)
const githubNewIssueUrl = computed(() => `https://github.com/${githubRepo.value}/issues/new`)

function parseReportType(raw: unknown): ReportType {
  if (typeof raw === 'string' && (REPORT_TYPES as readonly string[]).includes(raw)) {
    return raw as ReportType
  }
  return 'error-report'
}

function parseTopic(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().slice(0, 160) : ''
}

const form = reactive({
  type: parseReportType(route.query.type),
  topic: parseTopic(route.query.topic),
  description: '',
  contact: '',
  website: '',
})

watch(
  () => [route.query.type, route.query.topic] as const,
  ([nextType, nextTopic]) => {
    if (typeof nextType === 'string' && (REPORT_TYPES as readonly string[]).includes(nextType)) {
      form.type = nextType as ReportType
    }
    if (typeof nextTopic === 'string' && nextTopic.trim().length > 0) {
      form.topic = parseTopic(nextTopic)
    }
  },
)

const fieldErrors = reactive<ReportFieldErrors>({})
const submitError = ref<string | null>(null)
const isSubmitting = ref(false)
const submittedIssue = ref<ReportSuccessResponse | null>(null)

const activeTypeMeta = computed(() => REPORT_TYPE_META[form.type])
const descriptionLength = computed(() => form.description.trim().length)
const topicPlaceholder = computed(() => {
  return activeTypeMeta.value?.topicPlaceholder || 'Örn: Mazeret sınavı dilekçesi, OBS girişi...'
})

function clearFieldError(field: keyof ReportFieldErrors) {
  fieldErrors[field] = undefined
  if (submitError.value)
    submitError.value = null
}

function applyFlattenedErrors(rawErrors: Record<string, string[] | undefined>) {
  fieldErrors.type = rawErrors.type?.[0]
  fieldErrors.topic = rawErrors.topic?.[0]
  fieldErrors.description = rawErrors.description?.[0]
  fieldErrors.contact = rawErrors.contact?.[0]
}

function clearAllErrors() {
  fieldErrors.type = undefined
  fieldErrors.topic = undefined
  fieldErrors.description = undefined
  fieldErrors.contact = undefined
  submitError.value = null
}

function extractFriendlyErrorMessage(err: unknown): {
  message: string
  fields?: Record<string, string[] | undefined>
} {
  const fallback = 'Bildirimin şu an gönderilemedi. Bağlantını kontrol edip tekrar deneyebilir veya doğrudan GitHub üzerinden paylaşabilirsin.'
  if (!err || typeof err !== 'object')
    return { message: fallback }

  const errorObj = err as {
    statusMessage?: unknown
    data?: {
      statusMessage?: unknown
      message?: unknown
      data?: {
        fieldErrors?: Record<string, string[] | undefined>
      }
      fieldErrors?: Record<string, string[] | undefined>
    }
  }

  const fields = errorObj.data?.data?.fieldErrors ?? errorObj.data?.fieldErrors
  const serverMessage = errorObj.data?.message ?? errorObj.data?.statusMessage ?? errorObj.statusMessage

  if (typeof serverMessage === 'string' && serverMessage.trim().length > 0) {
    const trimmed = serverMessage.trim()
    const looksTechnical = /^(bad request|bad gateway|service unavailable|too many requests|internal server error|fetch|network|typeerror|error)/i.test(trimmed)
    return {
      message: looksTechnical ? fallback : trimmed,
      fields,
    }
  }

  return { message: fallback, fields }
}

async function handleSubmit() {
  if (isSubmitting.value)
    return

  clearAllErrors()

  const parsed = reportSchema.safeParse({
    type: form.type,
    topic: form.topic,
    description: form.description,
    contact: form.contact,
    website: form.website,
  })

  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error)
    applyFlattenedErrors(flattened.fieldErrors)
    if (flattened.fieldErrors.website?.[0]) {
      submitError.value = flattened.fieldErrors.website[0]
    }
    return
  }

  isSubmitting.value = true

  try {
    const deviceFingerprint = await getDeviceFingerprint()
    const response = await $fetch<ReportSuccessResponse>('/api/report', {
      method: 'POST',
      body: {
        ...parsed.data,
        ...(deviceFingerprint ? { deviceFingerprint } : {}),
      },
    })

    submittedIssue.value = response
  }
  catch (err: unknown) {
    const friendly = extractFriendlyErrorMessage(err)
    if (friendly.fields) {
      applyFlattenedErrors(friendly.fields)
    }
    submitError.value = friendly.message
  }
  finally {
    isSubmitting.value = false
  }
}

function resetForm() {
  submittedIssue.value = null
  clearAllErrors()
  form.topic = ''
  form.description = ''
  form.contact = ''
  form.website = ''
}
</script>

<template>
  <div class="pb-16">
    <!-- Page Header -->
    <section class="border-b border-border-default bg-gradient-to-b from-brand-primary-soft/75 to-bg-page">
      <div class="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-12">
        <div class="max-w-2xl">
          <h1 class="font-heading text-3xl font-extrabold tracking-tight text-brand-primary-deep dark:text-text-primary sm:text-4xl">
            Hata Bildir veya Yeni Bilgi Öner
          </h1>

          <p class="mt-2.5 text-sm leading-relaxed text-text-body sm:text-base">
            Eksik bir rehber, güncelliğini yitirmiş bir dilekçe adımı, açılmayan bir üniversite linki ya da öğrenci yapımı bir araç fikri mi var? Hesap açmana gerek kalmadan doğrudan buradan paylaşabilirsin.
          </p>
        </div>
      </div>
    </section>

    <!-- Main 2-Column Layout -->
    <section class="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6">
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <!-- Main Form / Success Column -->
        <div class="lg:col-span-8">
          <!-- Success State Card -->
          <div
            v-if="submittedIssue"
            class="rounded-2xl border border-status-success/25 bg-bg-card p-6 shadow-card sm:p-8"
          >
            <div class="flex flex-col items-center text-center">
              <div
                class="flex size-14 items-center justify-center rounded-full bg-status-success-bg text-status-success ring-8 ring-status-success-bg/60"
                aria-hidden="true"
              >
                <IconCircleCheck class="size-8" :stroke="1.8" />
              </div>

              <h2 class="mt-5 text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
                Bildirimin Alındı
              </h2>

              <p class="mt-2.5 max-w-md text-sm leading-relaxed text-text-body">
                Katkın için teşekkürler. Bildirimin topluluk inceleme listesine
                <strong class="font-mono font-semibold text-brand-primary dark:text-brand-sky">#{{ submittedIssue.issueNumber }}</strong>
                numarasıyla eklendi; gönüllü öğrenciler tarafından kontrol edilip rehbere yansıtılacak.
              </p>

              <p
                v-if="typeof submittedIssue.remainingDaily === 'number'"
                class="mt-2 text-xs text-text-muted"
              >
                <template v-if="submittedIssue.remainingDaily > 0">
                  Spam koruması kapsamında bugün bu cihazdan {{ submittedIssue.remainingDaily }} anonim bildirim hakkın kaldı.
                </template>
                <template v-else>
                  Bugünkü anonim bildirim hakkını doldurdun; diğer katkılarını doğrudan GitHub üzerinden gönderebilirsin.
                </template>
              </p>

              <div class="mt-7 flex flex-wrap items-center justify-center gap-3">
                <a
                  :href="submittedIssue.issueUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
                >
                  <IconBrandGithub class="size-4" :stroke="1.9" aria-hidden="true" />
                  <span>Bildirimi GitHub'da Gör</span>
                  <IconExternalLink class="size-3.5 opacity-80" :stroke="2" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  class="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-bg-card px-4 text-sm font-medium text-text-secondary transition-colors hover:border-brand-primary/40 hover:bg-bg-subtle hover:text-brand-primary dark:hover:text-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
                  @click="resetForm"
                >
                  <IconRefresh class="size-4" :stroke="1.9" aria-hidden="true" />
                  <span>Yeni Bildirim Gönder</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Form Card -->
          <form
            v-else
            novalidate
            class="rounded-2xl border border-border-default bg-bg-card p-5 shadow-card sm:p-7"
            @submit.prevent="handleSubmit"
          >
            <!-- Friendly Error Alert -->
            <div
              v-if="submitError"
              role="alert"
              class="mb-6 rounded-xl border border-status-danger/25 bg-status-danger-bg p-4 text-sm text-status-danger"
            >
              <div class="flex items-start gap-3">
                <IconAlertCircle class="mt-0.5 size-5 shrink-0" :stroke="1.9" aria-hidden="true" />
                <div class="min-w-0 flex-1">
                  <p class="font-medium leading-snug">
                    {{ submitError }}
                  </p>
                  <a
                    :href="githubNewIssueUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-status-danger underline underline-offset-3 hover:opacity-80"
                  >
                    <IconBrandGithub class="size-3.5" :stroke="2" aria-hidden="true" />
                    <span>Doğrudan GitHub üzerinden bildir</span>
                    <IconExternalLink class="size-3" :stroke="2" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <!-- 1. Report Type Radio Cards -->
            <fieldset class="space-y-2.5">
              <legend class="text-sm font-semibold text-text-primary">
                Bildirim Türü <span class="text-status-danger">*</span>
              </legend>

              <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <label
                  v-for="typeKey in REPORT_TYPES"
                  :key="typeKey"
                  :class="[
                    'relative flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all duration-150 focus-within:ring-2 focus-within:ring-brand-primary/40',
                    form.type === typeKey
                      ? 'border-brand-primary bg-brand-primary-soft/75 shadow-xs'
                      : 'border-border-default bg-bg-card hover:border-brand-sky-strong hover:bg-bg-subtle/60',
                  ]"
                >
                  <input
                    v-model="form.type"
                    type="radio"
                    name="report-type"
                    :value="typeKey"
                    class="sr-only"
                    @change="clearFieldError('type')"
                  >
                  <span
                    :class="[
                      'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                      form.type === typeKey
                        ? 'bg-brand-primary text-white'
                        : 'bg-bg-muted text-text-secondary',
                    ]"
                    aria-hidden="true"
                  >
                    <component :is="REPORT_TYPE_ICONS[typeKey]" class="size-4" :stroke="2" />
                  </span>

                  <span class="min-w-0 flex-1">
                    <span class="flex items-center justify-between gap-2">
                      <span
                        :class="[
                          'text-sm font-semibold',
                          form.type === typeKey ? 'text-brand-primary' : 'text-text-primary',
                        ]"
                      >
                        {{ REPORT_TYPE_META[typeKey].label }}
                      </span>
                      <IconCheck
                        v-if="form.type === typeKey"
                        class="size-4 shrink-0 text-brand-primary"
                        :stroke="2.4"
                        aria-hidden="true"
                      />
                    </span>
                    <span class="mt-0.5 block text-xs leading-relaxed text-text-muted">
                      {{ REPORT_TYPE_META[typeKey].description }}
                    </span>
                  </span>
                </label>
              </div>

              <p v-if="fieldErrors.type" class="text-xs font-medium text-status-danger">
                {{ fieldErrors.type }}
              </p>
            </fieldset>

            <Separator class="my-6" />

            <!-- 2. Topic -->
            <div class="space-y-2">
              <Label for="katki-topic" class="text-sm font-semibold text-text-primary">
                Sayfa / Konu <span class="text-status-danger">*</span>
              </Label>
              <Input
                id="katki-topic"
                v-model="form.topic"
                type="text"
                required
                maxlength="160"
                :placeholder="topicPlaceholder"
                :aria-invalid="Boolean(fieldErrors.topic)"
                class="h-10 bg-bg-page"
                @input="clearFieldError('topic')"
              />
              <p v-if="fieldErrors.topic" class="text-xs font-medium text-status-danger">
                {{ fieldErrors.topic }}
              </p>
            </div>

            <!-- 3. Description -->
            <div class="mt-5 space-y-2">
              <div class="flex items-baseline justify-between gap-2">
                <Label for="katki-description" class="text-sm font-semibold text-text-primary">
                  Açıklama <span class="text-status-danger">*</span>
                </Label>
                <span
                  :class="[
                    'font-mono text-xs',
                    descriptionLength >= 15
                      ? 'text-status-success'
                      : descriptionLength > 0
                        ? 'text-status-warning'
                        : 'text-text-muted',
                  ]"
                >
                  <template v-if="descriptionLength < 15">
                    {{ descriptionLength }} / 15 karakter (en az 15)
                  </template>
                  <template v-else>
                    {{ descriptionLength }} / 3000
                  </template>
                </span>
              </div>

              <Textarea
                id="katki-description"
                v-model="form.description"
                required
                rows="6"
                maxlength="3000"
                placeholder="Ne değişmeli, hangi bilgi eksik ya da önerdiğin araç ne işe yarıyor? Varsa resmi kaynak bağlantısını da ekleyebilirsin."
                :aria-invalid="Boolean(fieldErrors.description)"
                class="min-h-36 bg-bg-page leading-relaxed"
                @input="clearFieldError('description')"
              />

              <p v-if="fieldErrors.description" class="text-xs font-medium text-status-danger">
                {{ fieldErrors.description }}
              </p>
            </div>

            <!-- 4. Optional Contact -->
            <div class="mt-5 space-y-2">
              <Label for="katki-contact" class="text-sm font-semibold text-text-primary">
                İletişim <span class="font-normal text-text-muted">(İsteğe bağlı)</span>
              </Label>
              <Input
                id="katki-contact"
                v-model="form.contact"
                type="text"
                maxlength="120"
                placeholder="GitHub kullanıcı adı veya e-posta"
                :aria-invalid="Boolean(fieldErrors.contact)"
                class="h-10 bg-bg-page"
                @input="clearFieldError('contact')"
              />
              <p v-if="fieldErrors.contact" class="text-xs font-medium text-status-danger">
                {{ fieldErrors.contact }}
              </p>
              <p v-else class="text-xs text-text-muted">
                Boş bırakabilirsin. Sadece ek bilgi gerektiğinde ulaşabilmemiz için istenir.
              </p>
            </div>

            <!-- Hidden Honeypot -->
            <input
              v-model="form.website"
              type="text"
              name="website"
              tabindex="-1"
              autocomplete="off"
              class="hidden"
              aria-hidden="true"
            >

            <!-- Submit Bar -->
            <div class="mt-7 flex flex-col gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p class="text-xs leading-relaxed text-text-muted">
                Bildirim herkese açık inceleme listesinde yayınlanır; kişisel numara veya şifre paylaşma. Spam koruması için anonim form cihaz başına günde 3 bildirimle sınırlıdır.
              </p>

              <Button
                type="submit"
                size="lg"
                :disabled="isSubmitting"
                class="h-10 shrink-0 rounded-lg bg-brand-primary px-5 text-sm font-medium text-white hover:bg-brand-primary-hover"
              >
                <IconLoader2
                  v-if="isSubmitting"
                  class="size-4 animate-spin"
                  :stroke="2"
                  aria-hidden="true"
                />
                <IconSend
                  v-else
                  class="size-4"
                  :stroke="2"
                  aria-hidden="true"
                />
                <span>{{ isSubmitting ? 'Gönderiliyor...' : 'Bildirimi Gönder' }}</span>
              </Button>
            </div>
          </form>
        </div>

        <!-- Side Info Column -->
        <aside class="space-y-5 lg:col-span-4">
          <div class="rounded-2xl border border-border-default bg-bg-subtle p-5 sm:p-6">
            <h2 class="text-base font-semibold text-brand-primary">
              Topluluk Katkıları Nasıl İlerler?
            </h2>
            <p class="mt-2 text-sm leading-relaxed text-text-body">
              Gazi Rehber, Gazi öğrencilerinin imece usulü güncel tuttuğu açık kaynaklı bir rehberdir. İki şekilde katkı sağlayabilirsin:
            </p>

            <ul class="mt-4 space-y-3.5 text-sm">
              <li class="flex items-start gap-3">
                <span
                  class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-sky-soft text-brand-primary"
                  aria-hidden="true"
                >
                  <IconMessagePlus class="size-4" :stroke="2" />
                </span>
                <div>
                  <p class="font-semibold text-text-primary">
                    Form ile (Hesap Gerekmez)
                  </p>
                  <p class="mt-0.5 text-xs leading-relaxed text-text-muted">
                    Soldaki formu gönderdiğinde bildirimin otomatik olarak inceleme listesine düşer ve gönüllüler tarafından doğrulanır.
                  </p>
                </div>
              </li>

              <li class="flex items-start gap-3">
                <span
                  class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary"
                  aria-hidden="true"
                >
                  <IconGitPullRequest class="size-4" :stroke="2" />
                </span>
                <div>
                  <p class="font-semibold text-text-primary">
                    GitHub Üzerinden Doğrudan Düzenleme
                  </p>
                  <p class="mt-0.5 text-xs leading-relaxed text-text-muted">
                    GitHub hesabın varsa rehber veya topluluk dosyalarında doğrudan değişiklik önerisi açabilirsin.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          <!-- GitHub Repo Card -->
          <div class="rounded-2xl border border-brand-sky bg-brand-sky-subtle p-5 sm:p-6">
            <div class="flex items-center gap-2.5">
              <div
                class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white"
                aria-hidden="true"
              >
                <IconBrandGithub class="size-5" :stroke="1.9" />
              </div>
              <div class="min-w-0">
                <p class="text-xs font-medium text-text-muted">
                  Açık Kaynak Depo
                </p>
                <p class="truncate font-mono text-sm font-semibold text-brand-primary">
                  {{ githubRepo }}
                </p>
              </div>
            </div>

            <p class="mt-3 text-xs leading-relaxed text-text-body">
              Tüm rehber yazıları, öğrenci toplulukları, bağlantılar ve uygulama vitrini bu depoda herkese açık olarak tutulur.
            </p>

            <a
              :href="githubRepoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-brand-primary/25 bg-bg-card px-3.5 text-sm font-medium text-brand-primary dark:text-brand-sky transition-colors hover:border-brand-primary hover:bg-brand-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
            >
              <IconBrandGithub class="size-4" :stroke="1.9" aria-hidden="true" />
              <span>GitHub Deposunu Aç</span>
              <IconExternalLink class="size-3.5 opacity-75" :stroke="2" aria-hidden="true" />
            </a>
          </div>
        </aside>
      </div>
    </section>
  </div>
</template>
