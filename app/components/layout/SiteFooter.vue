<script setup lang="ts">
import { IconBrandGithub, IconExternalLink, IconFileText } from '@tabler/icons-vue'
import GaziLogo from '~/components/layout/GaziLogo.vue'

const runtimeConfig = useRuntimeConfig()
const githubRepo = computed(() => runtimeConfig.public.githubRepo || 'Squezilia/gazirehber')
const githubUrl = computed(() => `https://github.com/${githubRepo.value}`)

const GUIDE_LINKS = [
  { label: 'Tüm Rehberler', to: '/rehber' },
  { label: 'Yeni Başlayanlar', to: '/rehber?category=yeni-baslayanlar' },
  { label: 'Bürokrasi & Dilekçe', to: '/rehber?category=burokrasi' },
  { label: 'Kampüs Yaşamı', to: '/rehber?category=kampus' },
  { label: 'Akademik Süreçler', to: '/rehber?category=akademik' },
] as const

const DIRECTORY_LINKS = [
  { label: 'Öğrenci Toplulukları', to: '/topluluklar' },
  { label: 'Resmi Bağlantılar', to: '/baglantilar' },
  { label: 'Öğrenci Uygulamaları', to: '/uygulamalar' },
] as const
</script>

<template>
  <footer class="border-t border-brand-primary-dark bg-brand-primary-deep text-white">
    <div class="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-12">
        <!-- Brand Column -->
        <div class="md:col-span-4">
          <NuxtLink to="/" class="inline-flex items-center">
            <GaziLogo theme="dark" />
          </NuxtLink>

          <p class="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
            Gazi Üniversitesi öğrencilerinin akademik bürokrasi, kampüs yaşamı, topluluklar ve resmi hizmetlere hızlıca ulaşması için hazırlanan açık kaynaklı rehber.
          </p>

          <div class="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] text-brand-sky">
            <span class="size-1.5 rounded-full bg-brand-teal" aria-hidden="true" />
            <span>Açık Kaynak · Öğrenci Topluluğu</span>
          </div>
        </div>

        <!-- Column 1: Guides -->
        <div class="md:col-span-3">
          <h2 class="text-xs font-semibold tracking-wider text-brand-sky uppercase">
            Rehberler
          </h2>
          <ul class="mt-3.5 space-y-2.5 text-sm">
            <li v-for="link in GUIDE_LINKS" :key="link.to">
              <NuxtLink
                :to="link.to"
                class="text-white/75 transition-colors hover:text-white"
              >
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Column 2: Campus & Directories -->
        <div class="md:col-span-2">
          <h2 class="text-xs font-semibold tracking-wider text-brand-sky uppercase">
            Kampüs & Dizinler
          </h2>
          <ul class="mt-3.5 space-y-2.5 text-sm">
            <li v-for="link in DIRECTORY_LINKS" :key="link.to">
              <NuxtLink
                :to="link.to"
                class="text-white/75 transition-colors hover:text-white"
              >
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Column 3: Open Source & Contribute -->
        <div class="md:col-span-3">
          <h2 class="text-xs font-semibold tracking-wider text-brand-sky uppercase">
            Açık Kaynak & Katkı
          </h2>
          <ul class="mt-3.5 space-y-2.5 text-sm">
            <li>
              <NuxtLink
                to="/katki"
                class="text-white/75 transition-colors hover:text-white"
              >
                Hata Bildir / Bilgi Öner
              </NuxtLink>
            </li>
            <li>
              <NuxtLink
                to="/katki?type=broken-link"
                class="text-white/75 transition-colors hover:text-white"
              >
                Kırık Link Bildir
              </NuxtLink>
            </li>
            <li>
              <a
                href="/llms.txt"
                class="inline-flex items-center gap-1.5 font-mono text-xs text-white/75 transition-colors hover:text-white"
              >
                <IconFileText class="size-3.5 shrink-0 text-brand-sky" :stroke="1.9" aria-hidden="true" />
                <span>/llms.txt</span>
              </a>
            </li>
            <li>
              <a
                :href="githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 text-white/75 transition-colors hover:text-white"
              >
                <IconBrandGithub class="size-4 shrink-0 text-brand-sky" :stroke="1.9" aria-hidden="true" />
                <span>GitHub Deposu</span>
                <IconExternalLink class="size-3.5 shrink-0 opacity-70" :stroke="1.9" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Unofficial Disclaimer Bar -->
      <div class="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
        <p class="max-w-2xl leading-relaxed">
          Gazi Rehber, Gazi Üniversitesi öğrencileri tarafından geliştirilen bağımsız ve kar amacı gütmeyen bir topluluk projesidir. Gazi Üniversitesi'nin resmi kurumsal web sitesi değildir.
        </p>
        <p class="shrink-0 font-mono text-[11px] text-white/50">
          gazirehber.wiki
        </p>
      </div>
    </div>
  </footer>
</template>
