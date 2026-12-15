# Gazi Rehber

Gazi Üniversitesi öğrencilerinin akademik bürokrasi, kampüs yaşamı, öğrenci toplulukları, resmi üniversite bağlantıları ve öğrenci yapımı açık kaynak araçlara hızlıca ulaşabilmesi için geliştirilmiş **açık kaynaklı, Markdown/YAML tabanlı web rehberi ve PWA**.

- **Web:** https://gazirehber.wiki
- **Depo:** https://github.com/Squezilia/gazirehber
- **LLM Dizin Çıktısı:** https://gazirehber.wiki/llms.txt

> Gazi Rehber bağımsız bir öğrenci topluluğu projesidir; Gazi Üniversitesi Rektörlüğü veya Bilgi İşlem Daire Başkanlığı (BİDB) ile resmi bir bağlantısı yoktur.

---

## Özellikler

- **Akıllı Arama (`Cmd/Ctrl + K`):** Türkçe karakter normalize edilmiş anlık arama (`@nuxt/content` v3 `queryCollectionSearchSections` + `fuse.js`).
- **Yapılandırılmış İçerik Koleksiyonları:** Git tabanlı Markdown (`.md`) ve YAML (`.yml`) dosyaları; harici veritabanı, üyelik sistemi veya CMS gerektirmez.
- **PWA & Mobil Öncelikli Arayüz:** `@vite-pwa/nuxt` ile telefona kurulabilir yapı, Açık / Koyu / Sistem tema seçimi (`ColorModeSwitch`).
- **GitHub Issue Entegreli Katkı Formu (`/katki`):** Teknik bilgisi olmayan öğrenciler hata bildirimi, kırık link, yeni bilgi veya uygulama fikri gönderebilir; `POST /api/report` Zod doğrulamasından geçirip otomatik GitHub Issue açar.
- **Yapay Zeka Ajanları İçin Düz Metin Erişimi:** Dinamik `/llms.txt` ve RFC 9110 uyumlu `Accept: text/plain` içerik müzakeresi.

### Rotalar

| Rota | Açıklama |
| :--- | :--- |
| `/` | Ana sayfa, akıllı arama ve hızlı erişim kartları |
| `/rehber` | Kategori filtreli öğrenci rehberleri (`yeni-baslayanlar`, `burokrasi`, `kampus`, `akademik`) |
| `/rehber/<slug>` | İçindekiler (TOC), resmi kaynak bağlantısı ve GitHub düzenleme linkli rehber detayı |
| `/topluluklar` | Arama, kategori ve aktiflik filtreli öğrenci toplulukları dizini |
| `/topluluklar/<slug>` | Topluluk detayları, etkinlik listesi ve iletişim/katılım kanalları |
| `/baglantilar` | Kategori sekmeli resmi Gazi Üniversitesi portalları ve hizmet bağlantıları |
| `/uygulamalar` | Öğrenci yapımı açık kaynak araçlar, resmi uygulamalar ve proje fikirleri vitrini |
| `/katki` | Hata bildir, kırık link bildir, bilgi veya uygulama öner formu |
| `/llms.txt` | Koleksiyonlardan dinamik üretilen düz metin LLM indeksi |
| `/.well-known/security.txt` | RFC 9116 uyumlu güvenlik bildirim dosyası |
| `/humans.txt` | Proje ve geliştirici bilgileri |

---

## Yapay Zeka Ajanları İçin Düz Metin Erişimi

Tüm rehber ve dizin sayfaları `Accept: text/plain` HTTP başlığıyla istendiğinde HTML yerine `Content-Type: text/plain; charset=utf-8` ve `Vary: Accept` başlıklarıyla temiz Markdown/düz metin döner:

```bash
# Tüm içerik indeksini al
curl -s https://gazirehber.wiki/llms.txt

# Belirli bir rehberi doğrudan düz metin olarak oku
curl -s -H "Accept: text/plain" https://gazirehber.wiki/rehber/obs-bys-rehberi

# Topluluklar dizinini düz metin olarak listele
curl -s -H "Accept: text/plain" https://gazirehber.wiki/topluluklar
```

---

## Teknoloji Yığını

| Katman | Teknoloji |
| :--- | :--- |
| **Framework** | Nuxt 4 (Vue 3, TypeScript, native `app/` dizin yapısı) + Nitro |
| **İçerik Motoru** | `@nuxt/content` v3 (`content.config.ts`, `queryCollection`, `queryCollectionSearchSections`) |
| **Arayüz & Stil** | Tailwind CSS v4 (`@tailwindcss/typography`), `shadcn-vue`, `@tabler/icons-vue` |
| **Arama** | `fuse.js` (Türkçe karakter normalizasyonlu) |
| **Doğrulama** | `zod` (içerik şemaları ve `POST /api/report`) |
| **PWA** | `@vite-pwa/nuxt` (`registerType: 'autoUpdate'`) |
| **Runtime & Test** | Bun (`bun.lock`, `bun test`) |

---

## Kurulum ve Yerel Geliştirme

### Gereksinimler

- [Bun](https://bun.sh) (paket yöneticisi, çalışma zamanı ve test koşucusu)

### Adımlar

```bash
git clone https://github.com/Squezilia/gazirehber.git
cd gazirehber
bun install
cp .env.example .env
bun run dev
```

Uygulama varsayılan olarak `http://localhost:3000` adresinde başlar.

### Ortam Değişkenleri (`.env`)

| Değişken | Kapsam | Açıklama |
| :--- | :--- | :--- |
| `NUXT_PUBLIC_SITE_URL` | İstemci & Sunucu | Sitenin herkese açık URL'si (örn. `https://gazirehber.wiki`) |
| `NUXT_PUBLIC_GITHUB_REPO` | İstemci & Sunucu | GitHub depo adı (`Squezilia/gazirehber`) |
| `NUXT_GITHUB_TOKEN` | Yalnızca Sunucu | Sadece ilgili repoda `Issues: Read and write` yetkili Fine-Grained PAT |

> Not: Yerel geliştirmede sayfaları gezmek ve içerik düzenlemek için `NUXT_GITHUB_TOKEN` zorunlu değildir; yalnızca `/katki` formu üzerinden gerçek GitHub Issue açılmasını (`POST /api/report`) test ederken gerekir.

### Komutlar

| Komut | Açıklama |
| :--- | :--- |
| `bun run dev` | Geliştirme sunucusunu HMR ile başlatır |
| `bunx nuxi typecheck` | Vue ve TypeScript tip kontrolünü çalıştırır |
| `bun test` | Şema, API, `/llms.txt` ve `Accept: text/plain` testlerini çalıştırır |
| `bun run build` | Production Nitro/SSR derlemesini `.output/` içine üretir |
| `bun .output/server/index.mjs` | Derlenmiş production sunucusunu başlatır |

---

## İçerik Katkısı

Git kullanmadan katkı yapmak için site üzerindeki `/katki` formunu kullanabilir veya doğrudan GitHub üzerinden Pull Request (PR) açabilirsiniz.

### Dosya ve Biçim Kuralları

- Tüm içerik dosya adları küçük harf, Türkçe karaktersiz (`ç, ğ, ı, ö, ş, ü` olmadan) ASCII `kebab-case` olmalıdır (örn. `kampus-ulasim.md`).
- İçerik dosyalarında, kodda ve commit mesajlarında emoji kullanılmaz.
- PR açmadan önce şema doğrulaması için `bun test` komutunu çalıştırın.

### 1. Yeni Rehber Ekleme (`content/rehber/<slug>.md`)

```markdown
---
title: Kampüs Ulaşım Rehberi
description: Merkez, Maltepe ve Gölbaşı kampüslerine metro, otobüs ve ring hatlarıyla ulaşım.
category: kampus # yeni-baslayanlar | burokrasi | kampus | akademik
officialUrl: https://gazi.edu.tr
tags:
  - ulaşım
  - metro
  - ring
updatedAt: "2026-12-15"
---

## Merkez Kampüs (Beşevler)

Ankaray Beşevler veya Emek duraklarından yürüme mesafesindedir.
```

### 2. Öğrenci Topluluğu Ekleme (`content/topluluklar/<slug>.yml`)

```yaml
name: Örnek Gazi Topluluğu
shortCode: OGT
category: Teknoloji
description: Topluluğun kısa tanıtım metni.
isActive: true
campus: Merkez Kampüs / Beşevler
links:
  instagram: https://instagram.com/ornek
  website: https://ornek.example
```

### 3. Resmi Bağlantı Ekleme (`content/baglantilar/<slug>.yml`)

```yaml
title: Öğrenci Bilgi Sistemi (OBS)
description: Ders kaydı, not görüntüleme ve transkript işlemleri.
url: https://obs.gazi.edu.tr
category: akademik # akademik | kampus | fakulte | burokrasi
featured: true
order: 1
```

### 4. Öğrenci Uygulaması veya Proje Fikri Ekleme (`content/uygulamalar/<slug>.yml`)

```yaml
name: AGNO Hesaplayıcı
developer: Gazi Öğrenci Topluluğu
description: Dönemlik ve genel not ortalaması hesaplama aracı.
sourceType: student-oss # student-oss | official
status: aktif # aktif | gelistiriliyor | fikir
platforms:
  - web
url: https://ornek.example
repoUrl: https://github.com/ornek/agno
ctaLabel: Aracı Aç
```

> Mimari kural: Kullanıcı girişi, veritabanı veya ayrı backend gerektiren öğrenci projeleri bu deponun içine gömülmez; kendi repolarında geliştirilip `/uygulamalar` altında vitrinlenir.

---

## Production Dağıtımı (VDS + PM2 + Cloudflare Tunnel)

```bash
git clone https://github.com/Squezilia/gazirehber.git
cd gazirehber
cp .env.example .env
# .env dosyasındaki değerleri doldurun

bun install
bun run build
pm2 start "bun .output/server/index.mjs" --name gazirehber
pm2 save
```

Ağ erişimi ve HTTPS için sunucuda `cloudflared` servisini başlatıp Cloudflare Zero Trust üzerinden ilgili alan adını `http://localhost:3000` hedefine yönlendirin.

---

## Dokümantasyon ve Güvenlik

- **Teknik Şartname:** [SPEC.md](./SPEC.md)
- **Ajan ve Geliştirici Protokolü:** [AGENTS.md](./AGENTS.md)
- **İçerik Şemaları:** [content.config.ts](./content.config.ts)
- **Güvenlik Politikası:** [SECURITY.md](./SECURITY.md)

Güvenlik açıklarını herkese açık Issue veya `/katki` formu üzerinden **bildirmeyin**; bunun yerine [GitHub Private Vulnerability Reporting](https://github.com/Squezilia/gazirehber/security/advisories/new) bağlantısını kullanın.

---

## Lisans

Bu depo çift lisanslıdır:

- **Kaynak Kod (`app/`, `server/`, `shared/`, `tests/` ve yapılandırma dosyaları):** [Apache License 2.0](./LICENSE) (`Apache-2.0`)
- **İçerik (`content/` altındaki tüm rehber, topluluk, bağlantı ve uygulama kayıtları):** [Creative Commons Attribution-ShareAlike 4.0 International](./content/LICENSE) (`CC-BY-SA-4.0`)
