import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['shadcn-nuxt', '@nuxtjs/robots', '@nuxtjs/sitemap', '@nuxt/content', '@vite-pwa/nuxt'],
  site: {
    url: 'https://gazirehber.wiki',
    name: 'Gazi Rehber',
  },
  robots: {
    botDetection: false,
    credits: false,
    disallow: ['/api/report', '/api/__sitemap__/'],
  },
  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    exclude: ['/api/**'],
  },
  routeRules: {
    '/llms-full.txt': { robots: 'noindex, follow' },
  },
  css: ['~/assets/css/tailwind.css'],
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
  shadcn: {
    prefix: '',
    componentDir: '@/components/ui',
  },
  content: {
    experimental: {
      sqliteConnector: 'bun',
    },
  },
  app: {
    head: {
      htmlAttrs: {
        lang: 'tr',
      },
      title: 'Gazi Rehber',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Gazi Üniversitesi öğrencileri için akademik bürokrasi, kampüs yaşamı, topluluklar ve resmi hizmet rehberi.',
        },
        { name: 'theme-color', content: '#113971' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', sizes: 'any', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
      ],
      script: [
        {
          innerHTML: `(function(){try{var p=localStorage.getItem('gazirehber:color-mode')||'system';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`,
        },
      ],
    },
  },
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Gazi Rehber',
      short_name: 'Gazi Rehber',
      description: 'Gazi Üniversitesi öğrencileri için akademik bürokrasi, kampüs yaşamı, topluluklar ve resmi hizmet rehberi.',
      lang: 'tr',
      theme_color: '#113971',
      background_color: '#ffffff',
      display: 'standalone',
      start_url: '/',
      icons: [
        {
          src: '/pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
        },
        {
          src: '/pwa-maskable-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    generateSW: {
      navigateFallback: null,
      globStrict: false,
      globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      navigateFallbackDenylist: [/^\/api\//],
      runtimeCaching: [
        {
          urlPattern: /^\/api\/content\//,
          handler: 'StaleWhileRevalidate',
          options: {
            cacheName: 'gazirehber-content-api',
            expiration: {
              maxEntries: 64,
              maxAgeSeconds: 60 * 60 * 24,
            },
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },
      ],
    },
    devOptions: {
      enabled: false,
    },
  },
  nitro: {
    prerender: {
      routes: ['/api/content/search'],
    },
  },
  runtimeConfig: {
    githubToken: '',
    public: {
      siteUrl: '',
      githubRepo: '',
    },
  },
})
