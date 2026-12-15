# Gazi Rehber — Teknik Şartname (SPEC.md)

## 1. Proje Özeti & Amaç
Gazi Üniversitesi öğrencilerinin (özellikle yeni başlayanların) akademik bürokrasi, kampüs yaşamı, dilekçe/mazeret süreçleri, öğrenci toplulukları, merkezi üniversite bağlantıları ve açık kaynaklı öğrenci araçları/proje fikirleri hakkında güncel, doğrulanmış ve hızlı bilgiye ulaşmasını sağlayan **açık kaynaklı, statik/Markdown tabanlı web rehberi ve PWA**.

* **Hedef:** Düşük bakım maliyetli, topluluk katkısına açık (GitHub PR & Issue tabanlı), yapay zeka ajanları tarafından okunabilir (`llms.txt`) ve okul ağı (Eduroam/ULAKBİM) kısıtlamalarına takılmadan çalışan hızlı bir platform.
* **Kapsam Dışı (Out of Scope):** Kullanıcı girişi/üyelik sistemi, harici veritabanı (PostgreSQL/MongoDB), Headless CMS (Strapi vb.), ayrı backend servisleri (Elysia/Express).

---

## 2. Teknoloji Yığını (Tech Stack)

| Katman | Teknoloji | Notlar |
| :--- | :--- | :--- |
| **Framework** | Nuxt 4 (Vue 3, TypeScript) | Native `app/` dizin yapısı, SSR/Hybrid veya Bun Nitro server |
| **İçerik Motoru** | `@nuxt/content` **v3** | **KRİTİK:** Kesinlikle v3 syntax (`content.config.ts`, `queryCollection`) kullanılacak. Eski v2 (`queryContent`) yasak. |
| **Stil & UI** | Tailwind CSS + `shadcn-vue` | Figma Auto Layout tasarımına birebir uyumlu, mobil öncelikli (mobile-first). |
| **PWA** | `@vite-pwa/nuxt` | Offline temel önbellekleme ve telefona kurulum (Add to Home Screen). |
| **SEO** | `@nuxtjs/robots` + `@nuxtjs/sitemap` | Dinamik `/robots.txt`, `/sitemap.xml` ve `X-Robots-Tag` / robots meta yönetimi (`@nuxt/content` öncesinde yüklenir). |
| **Runtime** | Bun (veya Node 20+) | Sunucuda `bun run build` ve PM2 ile `bun .output/server/index.mjs`. |
| **Hosting & Ağ** | Vulut VDS (Ubuntu) + Cloudflare Tunnel (`cloudflared`) | Okul internetinde engellenmemesi için Cloudflare Proxy/Tunnel üzerinden HTTPS. |

---

## 3. Klasör & Mimari Yapısı

```text
.
├── app/
│   ├── app.vue                 # Kök Vue uygulama kabuğu
│   ├── error.vue               # Özel 404 & genel hata sayfası (Nuxt 4 error handler)
│   ├── components/             # shadcn-vue ve özel bileşenler
│   ├── composables/            # Otomatik içe aktarılan composable'lar
│   ├── layouts/                # Sayfa düzenleri
│   ├── pages/
│   │   ├── index.vue           # Ana sayfa (Akıllı Arama + Hızlı Erişim Kartları)
│   │   ├── rehber/
│   │   │   ├── index.vue       # Kategori bazlı rehber listesi
│   │   │   └── [...slug].vue   # Markdown detay sayfası (<ContentRenderer />)
│   │   ├── topluluklar/
│   │   │   ├── index.vue       # Filtrelenebilir topluluklar dizini
│   │   │   └── [slug].vue      # Topluluk detay sayfası
│   │   ├── baglantilar.vue     # Merkezi hizmet geçidi (resmi üniversite linkleri)
│   │   ├── uygulamalar.vue     # Öğrenci yapımı araçlar, resmi uygulamalar & proje fikirleri
│   │   └── katki.vue           # Hata bildir / bilgi veya uygulama öner formu
│   └── utils/                  # İstemci yardımcı fonksiyonları
├── content/
│   ├── rehber/                 # Markdown (.md) formatında rehber yazıları
│   │   ├── dilekce-surecleri.md
│   │   ├── mazeret-sinavi.md
│   │   ├── obs-bys-rehberi.md
│   │   └── kampus-ulasim.md
│   ├── topluluklar/            # YAML (.yml) formatında öğrenci toplulukları
│   │   ├── bilgisayar-toplulugu.yml
│   │   └── ...
│   ├── baglantilar/            # YAML (.yml) formatında resmi hizmet/kampüs bağlantıları
│   │   ├── obs.yml
│   │   └── ...
│   └── uygulamalar/            # YAML (.yml) formatında öğrenci araçları & proje fikirleri
│       ├── agno-hesaplayici.yml
│       └── ...
├── public/                     # Statik dosyalar (PWA ikonları, humans.txt, .well-known/security.txt)
├── server/
│   ├── api/
│   │   ├── __sitemap__/        # @nuxtjs/sitemap dinamik URL kaynağı (/api/__sitemap__/urls)
│   │   ├── content/            # Salt-okunur sunucu-içi @nuxt/content/server JSON uçları (istemcide sqlite3.wasm yüklenmez)
│   │   │   ├── rehber/         # GET /api/content/rehber ve /api/content/rehber/[...slug]
│   │   │   ├── topluluklar/    # GET /api/content/topluluklar ve /api/content/topluluklar/[slug]
│   │   │   ├── baglantilar.get.ts
│   │   │   ├── uygulamalar.get.ts
│   │   │   └── search.get.ts
│   │   └── report.post.ts      # Hata bildir / bilgi öner -> GitHub Issue açar
│   ├── middleware/
│   │   └── text-plain.ts       # Accept: text/markdown | text/plain içerik müzakeresi ve *.md rotaları
│   └── routes/
│       ├── llms.txt.ts         # Tüm rehberlerin LLM dostu özet dizini (/llms.txt)
│       └── llms-full.txt.ts    # Tüm 4 koleksiyonun tek dosyada tam Markdown dökümü (/llms-full.txt)
├── shared/                     # İstemci ve sunucu ortak tip/Zod şemaları
├── tests/                      # Bun otomatik testleri
├── SECURITY.md                 # Açık kaynak sorumlu bildirim (Responsible Disclosure) politikası
├── content.config.ts           # @nuxt/content v3 koleksiyon ve Zod şemaları
├── nuxt.config.ts
└── .env                        # NUXT_PUBLIC_SITE_URL, NUXT_PUBLIC_GITHUB_REPO, NUXT_GITHUB_TOKEN
```

---

## 4. Veri Modelleri & `@nuxt/content` v3 Şeması

### `content.config.ts`
Tüm kod üreten ajanlar bu şemaya birebir uymak zorundadır:

```ts
import { defineContentConfig, defineCollection, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    rehber: defineCollection({
      type: 'page',
      source: 'rehber/**/*.md',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        category: z.enum(['yeni-baslayanlar', 'burokrasi', 'kampus', 'akademik']),
        officialUrl: z.string().url().optional(),
        tags: z.array(z.string()).default([]),
        updatedAt: z.string().optional() // YYYY-MM-DD
      })
    }),
    topluluklar: defineCollection({
      type: 'data',
      source: 'topluluklar/**/*.yml',
      schema: z.object({
        name: z.string(),
        shortCode: z.string().max(3).optional(), // 2-3 karakter monogram (yoksa baş harflerden üretilir)
        category: z.string(), // Teknoloji, Kültür-Sanat, Spor, Kariyer vb.
        description: z.string(),
        about: z.string().optional(), // Detay sayfası için uzun açıklama
        tags: z.array(z.string()).default([]),
        isActive: z.boolean().default(true),
        verifiedTerm: z.string().optional(), // örn. "2026 Güz"
        verifiedAt: z.string().optional(), // YYYY-MM-DD
        memberCount: z.string().optional(), // örn. "420+"
        meetingSchedule: z.string().optional(), // örn. "Çarşamba 17:30"
        campus: z.string().optional(), // örn. "Maltepe / Merkez Kampüs"
        events: z.array(z.object({
          date: z.string(), // YYYY-MM-DD
          title: z.string(),
          location: z.string(),
          status: z.enum(['upcoming', 'registration-open', 'completed']).default('upcoming')
        })).default([]),
        links: z.object({
          instagram: z.string().url().optional(),
          website: z.string().url().optional(),
          whatsapp: z.string().url().optional(),
          discord: z.string().url().optional(),
          github: z.string().url().optional(),
          linkedin: z.string().url().optional()
        }).optional()
      })
    }),
    baglantilar: defineCollection({
      type: 'data',
      source: 'baglantilar/**/*.yml',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        url: z.string().url(),
        category: z.enum(['akademik', 'kampus', 'fakulte', 'burokrasi']),
        featured: z.boolean().default(false),
        order: z.number().int().optional()
      })
    }),
    uygulamalar: defineCollection({
      type: 'data',
      source: 'uygulamalar/**/*.yml',
      schema: z.object({
        name: z.string(),
        developer: z.string(), // örn. "Gazi Bilişim Ekibi", "Gazi Üniversitesi BİDB"
        description: z.string(),
        sourceType: z.enum(['student-oss', 'official']),
        status: z.enum(['aktif', 'gelistiriliyor', 'fikir']).default('aktif'),
        platforms: z.array(z.enum(['web', 'ios', 'android', 'telegram', 'rss', 'email'])).default(['web']),
        url: z.string().url().optional(), // "fikir" aşamasındaki projelerde opsiyonel
        repoUrl: z.string().url().optional(), // Açık kaynak öğrenci projeleri için GitHub linki
        icon: z.string().optional(), // Tabler ikon adı (örn. "calculator", "tools-kitchen-2")
        badgeText: z.string().optional(), // örn. "Ücretsiz · Öğrenci Doğrulaması Gerekmez"
        ctaLabel: z.string().default('Aracı Aç')
      })
    })
  }
})
```

### Scraping ve İçerik Ajanları İçin Çıktı Kuralları
Gazi Üniversitesi web sayfalarından veri toplayan veya topluluk katkısı hazırlayan ajanlar çıktıyı doğrudan aşağıdaki formatlarda kaydetmelidir:
1. **Rehber Dosyaları (`content/rehber/<slug>.md`):**
   * Dosya adları Türkçe karaktersiz, küçük harf ve tireli (`kebab-case`) olmalıdır.
   * Frontmatter eksiksiz doldurulmalı, kaynak sayfanın resmi linki `officialUrl` alanına yazılmalıdır.
   * İçerik gereksiz HTML/navigasyon kalıntılarından arındırılmış, temiz Markdown başlık hiyerarşisi (`##`, `###`) ve adım adım listelerle yazılmalıdır.
2. **Topluluk Dosyaları (`content/topluluklar/<slug>.yml`):**
   * Her topluluk ayrı `.yml` dosyası olarak kaydedilmelidir (GitHub PR ile kolay düzenleme için). Ek detay alanları (`about`, `events`, `campus`, `meetingSchedule`) opsiyoneldir; minimum geçerli kayıt için `name`, `category`, `description` yeterlidir.
3. **Bağlantı Dosyaları (`content/baglantilar/<slug>.yml`):**
   * Her resmi sistem veya hizmet ayrı `.yml` dosyası olarak kaydedilir; `url` alanı geçerli `https://` adres içermelidir.
4. **Uygulama & Fikir Dosyaları (`content/uygulamalar/<slug>.yml`):**
   * Her öğrenci aracı, resmi uygulama veya fikir aşamasındaki proje ayrı `.yml` dosyası olarak kaydedilir. `status: 'fikir'` veya `'gelistiriliyor'` olan kayıtlar için `url` zorunlu değildir; varsa `repoUrl` eklenir.

---

## 5. Temel Özellikler (MVP — Öncelik Sırasına Göre)

### 5.1. Ana Sayfa: Akıllı Arama & Hızlı Erişim Kartları (`/`)
* **Akıllı Arama:** Sunucu tarafında `@nuxt/content/server` üzerinden `queryCollectionSearchSections(event, 'rehber', { extraFields: ['category'] })` çıktısını dönen `GET /api/content/search` endpoint'i (`fuse.js` ile Türkçe normalizasyonlu fuzzy search) kullanılarak tüm rehber başlıkları ve içerikleri anlık aranabilmelidir. Klavye kısayolu (`Cmd/Ctrl + K`) desteklenmelidir.
* **Sıfır İstemci WASM Kuralı:** Tüm `@nuxt/content` v3 sorguları yalnızca sunucu tarafında (`@nuxt/content/server`, `server/api/content/*`, `llms.txt.ts`, `text-plain.ts`) çalışır; istemci bundle'ına `@sqlite.org/sqlite-wasm` (~1.08 MB) dahil edilmez.
* **Hızlı Erişim Kartları:** Öğrencilerin en sık aradığı 4-6 kritik konu (örn. OBS/BYS, Dilekçe & Mazeret, Kampüs Ulaşım, Topluluklar) tek tıkla erişilebilir kartlar halinde sunulmalıdır.

### 5.2. Rehber Sayfaları (`/rehber` ve `/rehber/[...slug]`)
* Kategori filtreleme (`yeni-baslayanlar`, `burokrasi`, `kampus`, `akademik`); liste verisi `GET /api/content/rehber` (yalnızca metadata, `body` hariç), detay verisi `GET /api/content/rehber/<slug>` üzerinden çekilir.
* Detay sayfasında `<ContentRenderer :value="page" />` ile temiz tipografi (`@tailwindcss/typography` / `prose`), sağda/üstte İçindekiler (TOC) ve varsa "Resmi Kaynağa Git" (`officialUrl`) butonu.
* Her rehberin altında "Bu sayfayı GitHub'da düzenle" (doğrudan repo'daki ilgili `.md` dosyasına link) ve "Hata Bildir" butonu yer almalıdır.

### 5.3. Topluluklar Dizini & Detay Sayfası (`/topluluklar` ve `/topluluklar/[slug]`)
* Veriler sunucu tarafı `queryCollection(event, 'topluluklar')` üzerine kurulu `GET /api/content/topluluklar` ve `GET /api/content/topluluklar/<slug>` uçlarından çekilir.
* Dizin (`/topluluklar`): Arama çubuğu + kategori filtresi + "Sadece Aktif Topluluklar" toggle'ı; kartlarda topluluk adı, kısa açıklama, aktiflik rozeti, sosyal medya linkleri ve detay sayfasına geçiş.
* Detay (`/topluluklar/[slug]`): Breadcrumb (`Topluluklar / Kategori / Ad`), monogram/başlık, uzun açıklama (`about`), ilgi etiketleri (`tags`), yaklaşan/son etkinlikler (`events`), sağ kolonda iletişim/katılım kanalları (`links`), toplantı zamanı/kampüs/doğrulama tarihi ve `/katki?topic=<slug>` bağlantılı "Bilgi Eski mi? Güncelleme Öner" aksiyonu. Opsiyonel alanlar boşsa ilgili bölüm gizlenir.

### 5.4. Merkezi Hizmet Geçidi — Bağlantılar (`/baglantilar`)
* Sunucu tarafı `queryCollection(event, 'baglantilar').all()` üzerine kurulu `GET /api/content/baglantilar` ile Gazi Üniversitesi'nin dağınık resmi portalları tek geçitte toplanır.
* Kategori sekmeleri: `Tümü`, `Akademik Sistemler` (`akademik`), `Kampüs & Yaşam` (`kampus`), `Fakülte Duyuruları` (`fakulte`), `Bürokrasi & Destek` (`burokrasi`).
* Kartlarda başlık, kısa açıklama, temiz alan adı/yol gösterimi ve dış bağlantı aksiyonu; üstte `/katki?type=broken-link` adresine yönlenen "Kırık Link / Yeni Bağlantı Öner" butonu.

### 5.5. Uygulamalar, Öğrenci Araçları & Fikir Vitrini (`/uygulamalar`)
* Sunucu tarafı `queryCollection(event, 'uygulamalar').all()` üzerine kurulu `GET /api/content/uygulamalar` ile öğrenci yapımı açık kaynak araçlar, resmi üniversite uygulamaları ve geliştirme/fikir aşamasındaki Gazi projeleri sergilenir.
* Filtre sekmeleri: `Tümü`, `Öğrenci Yapımı · Açık Kaynak`, `Resmi Uygulamalar`, `Web Araçları`, `Mobil & Botlar`.
* Durum rozetleri: `aktif`, `gelistiriliyor`, `fikir` (yeni öğrenci fikirlerinin duyurulup katkıcı bulması için mini kuluçka vitrini). Üstte `/katki?type=app-suggestion` bağlantılı "Uygulamanı / Fikrini Gönder" butonu.
* **Mimari Kural:** Auth, veritabanı veya ayrı backend gerektiren öğrenci projeleri Gazi Rehber'in içine gömülmez; kendi repolarında geliştirilip bu sayfadan vitrinlenir. Yalnızca backend gerektirmeyen saf istemci-içi küçük hesaplayıcılar ileride opsiyonel olarak eklenebilir.

### 5.6. Hata Bildir / Bilgi & Uygulama Öner Formu (`/katki` ve `POST /api/report`)
* Kullanıcının form üzerinden (Sayfa/Konu, Tür: Hata Bildir / Yeni Bilgi Öner / Kırık Link / Uygulama & Fikir Öner, Açıklama, İsteğe bağlı İletişim) gönderim yapmasını sağlar; `?type=` ve `?topic=` sorgu parametreleriyle ön-doldurma desteklenir.
* `server/api/report.post.ts` endpoint'i gelen veriyi doğrular (Zod), honeypot alanı (`website`) kontrol eder ve çok katmanlı kötüye kullanım koruması (`reportAbuseGuard`) uygular:
  * **Cihaz Parmak İzi Kotası:** İstemcide üretilen SHA-256 cihaz parmak izi (`app/utils/deviceFingerprint.ts`; JS olmadan gelen isteklerde sunucu başlık özeti fallback'i) başına **günde 3 bildirim**.
  * **IP Kotası (Eduroam NAT uyumlu):** IP başına **15 dakikada 3**, **günde 10 bildirim**.
  * **Global Devre Kesici:** Tüm kullanıcılar toplamında **10 dakikada 6**, **günde 25 Issue** tavanı (bakımcının GitHub hesabını toplu bot spam'inden korur).
  * **Tekrar İçerik Koruması:** Aynı normalize edilmiş bildirim içeriği 1 saat boyunca tekrarlanamaz.
* `useRuntimeConfig().githubToken` (`NUXT_GITHUB_TOKEN` ile runtime'da override edilen, sadece ilgili repoda `issues: write` yetkili Fine-Grained PAT) kullanarak GitHub REST API üzerinden otomatik Issue açar (IP veya cihaz parmak izi hiçbir zaman Issue metnine yazılmaz).
* Başarılı gönderimde kullanıcıya açılan Issue linki, kalan günlük anonim hak sayısı ve anlaşılır Türkçe onay mesajı; limit aşıldığında (HTTP 429) kalan katkıları doğrudan GitHub üzerinden göndermeye yönlendiren sade Türkçe uyarı gösterilir.

### 5.7. AI & LLM Erişilebilirliği (`/llms.txt`, `/llms-full.txt`, `*.md` & `Accept: text/markdown`) ve Web Standartları
* `server/routes/llms.txt.ts` üzerinden `Content-Type: text/plain; charset=utf-8` başlığı ile servis edilir; `@nuxt/content` koleksiyonlarından her istekte dinamik olarak üretilir.
* Proje özeti, en başta ajanlar için `.md` bağlantıları ile `Accept: text/markdown` / `Accept: text/plain` kullanım yönergesi, `/llms-full.txt` bağlantısı ve tüm rehberlerin `.md` URL'leri (bağlantılar/uygulamalar/topluluklar sayılarıyla birlikte) standart `llms.txt` formatında dinamik olarak listelenir.
* `server/routes/llms-full.txt.ts` tüm 4 koleksiyonu (`rehber` tam gövdeleri, `topluluklar`, `baglantilar`, `uygulamalar`) tek dosyada Markdown olarak sunar (`Content-Type: text/plain; charset=utf-8`, `X-Robots-Tag: noindex, follow`).
* `server/middleware/text-plain.ts` iki erişim biçimini birlikte destekler:
  * **Doğrudan `.md` son eki:** `/index.md`, `/rehber.md`, `/rehber/<slug>.md`, `/topluluklar.md`, `/topluluklar/<slug>.md`, `/baglantilar.md`, `/uygulamalar.md`, `/katki.md` istekleri özel başlık gerekmeden `Content-Type: text/markdown; charset=utf-8`, `X-Robots-Tag: noindex, follow` ve `Link: <kanonik-url>; rel="canonical"` ile temiz Markdown döner.
  * **İçerik müzakeresi:** Herhangi bir sayfa rotasına `Accept: text/markdown` veya `Accept: text/plain` başlığıyla GET/HEAD isteği atıldığında `Vary: Accept` ve istenen tipe uygun `Content-Type` (`text/markdown; charset=utf-8` veya `text/plain; charset=utf-8`) ile temiz Markdown / düz metin dönülür.
* Güvenlik ve şeffaflık standartları için `public/.well-known/security.txt` (RFC 9116), `SECURITY.md` ve `public/humans.txt` dosyaları sunulur.
* Arama motoru tarama ve indeksleme yönetimi için `@nuxtjs/robots` ve `@nuxtjs/sitemap` (`nuxt.config.ts` içinde `@nuxt/content` öncesinde) kullanılır:
  * `/robots.txt` dinamik olarak üretilir; `/api/report` ve `/api/__sitemap__/` yolları engellenir, `/api/content/*` ve `/llms.txt` erişime açık bırakılır, `botDetection: false` ile gereksiz istemci yükü engellenir ve `Sitemap: https://gazirehber.wiki/sitemap.xml` otomatik eklenir.
  * `/sitemap.xml` statik sayfaların yanında `server/api/__sitemap__/urls.ts` üzerinden tüm `/rehber/<slug>` ve `/topluluklar/<slug>` dinamik rotalarını (`updatedAt` / `verifiedAt` geçerliyse `lastmod` ile) içerir; `/api/**` yolları hariç tutulur.

### 5.8. PWA Desteği, Tema Seçimi & Boş Durum (Empty State) Standardı
* `@vite-pwa/nuxt` ile `manifest.webmanifest` (uygulama adı, tema rengi, 192x192 ve 512x512 ikonlar) tanımlanır; `registerType: 'autoUpdate'` ile otomatik güncellenir ve `generateSW.runtimeCaching` (`StaleWhileRevalidate`, `/^\/api\/content\//`) ile içerik JSON yanıtları çevrimdışı kullanım için önbelleklenir.
* **Tema Seçimi (Light / Dark / System):** Footer içinde 3 seçenekli (`Açık`, `Koyu`, `Sistem`) tema değiştirici (`ColorModeSwitch.vue` + `useColorMode.ts`) yer alır; FOUC önleyici ön-yükleme betiği ile tarayıcı tercihine göre `.dark` sınıfı uygulanır.
* **Birleşik Sayfa Şablonu:** Tüm dizin sayfaları (`/rehber`, `/topluluklar`, `/baglantilar`, `/uygulamalar`) ve `/katki` sayfası ortak tam-genişlik yumuşak geçişli başlık şablonunu kullanır; başlık üstü gereksiz rozet/chip kullanılmaz.
* **Boş Durum Kuralı:** Tüm dizin sayfaları (`/rehber`, `/topluluklar`, `/baglantilar`, `/uygulamalar`), koleksiyon henüz 0 kayıt içerdiğinde veya filtre eşleşmesi olmadığında kırık/boş ekran yerine sade Türkçe boş durum mesajı, filtre sıfırlama (filtre aktifse) ve `/katki` aksiyon butonu gösterir.
* **404 & Hata Sayfası (`app/error.vue`):** Var olmayan rotalar, geçersiz `/rehber/[...slug]` veya `/topluluklar/[slug]` istekleri ve beklenmedik sunucu hataları geliştirici jargonu içermeyen özel Türkçe hata sayfasıyla karşılanır (`clearError({ redirect: '/' })` ile Ana Sayfaya Dön, Rehberlere Git ve `/katki?type=broken-link` Kırık Link Bildir aksiyonları).

---

## 6. Ortam Değişkenleri (`.env.example`)

```env
NUXT_SITE_URL=https://gazirehber.wiki
NUXT_PUBLIC_SITE_URL=https://gazirehber.wiki
NUXT_PUBLIC_GITHUB_REPO=Squezilia/gazirehber
NUXT_GITHUB_TOKEN=github_pat_xxxxxxxxxxxxx
```

* `nuxt.config.ts` içinde tüm `runtimeConfig` değerleri (özellikle `githubToken`) boş string (`''`) varsayılanıyla tanımlanır; `NUXT_*` ve `NUXT_PUBLIC_*` değişkenleri runtime'da otomatik override edilir. Private token asla `runtimeConfig.public` altına veya `process.env` ile build çıktısına gömülmez.

---

## 7. Deployment & Altyapı (Vulut VDS + Cloudflare Tunnel)

1. **Sunucu Hazırlığı:**
   * 4 GB Swap alanı oluştur (build sırasında OOM önlemek için).
   * Bun ve PM2 kur.
2. **Uygulama Ayağa Kaldırma:**
   ```bash
   git clone <REPO_URL>
   cd gazi-rehber
   bun install
   bun run build
   pm2 start "bun .output/server/index.mjs" --name gazi-rehber
   pm2 save
   ```
3. **Ağ & HTTPS:**
   * Sunucuya `cloudflared` kur ve Cloudflare Zero Trust Dashboard'dan alınan token ile servis olarak başlat.
   * Public Hostname olarak domain'i `http://localhost:3000` adresine yönlendir. (Sunucuda 80/443 portu açmaya veya Nginx/Caddy/Certbot kurmaya gerek yoktur.)

---

## 8. Teslim Öncesi Kabul Kriterleri (Checklist)
- [ ] Ana sayfada akıllı arama çalışıyor ve ilgili rehbere yönlendiriyor.
- [ ] `/rehber` kategori listesi ve `/rehber/[...slug]` detay sayfası eksiksiz görüntüleniyor.
- [ ] `/topluluklar` kategori ve aktiflik durumuna göre filtreleniyor; `/topluluklar/[slug]` detay sayfası çalışıyor.
- [ ] `/baglantilar` kategori sekmeleriyle filtreleniyor ve dış linkler doğru açılıyor.
- [ ] `/uygulamalar` kaynak/platform sekmeleriyle filtreleniyor; `aktif` / `gelistiriliyor` / `fikir` rozetleri düzgün görünüyor.
- [ ] Henüz içeriği olmayan (0 kayıtlı) koleksiyon sayfalarında temiz Türkçe boş durum ve `/katki` yönlendirmesi görünüyor.
- [ ] Var olmayan bir URL'ye gidildiğinde `app/error.vue` özel Türkçe 404 sayfası düzgün render oluyor.
- [ ] Hata bildir / öneri formu gönderildiğinde GitHub reposunda gerçek bir Issue oluşuyor.
- [ ] `/llms.txt` endpoint'i 200 OK ve temiz metin dönüyor.
- [ ] Site mobilde düzgün görünüyor ve PWA olarak kurulabiliyor.
- [ ] Okul interneti (Eduroam) üzerinden Cloudflare Tunnel ile sorunsuz erişiliyor.