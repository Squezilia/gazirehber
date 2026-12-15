import type { ReportType } from '../schemas/report'

export type BadgeTone = 'navy' | 'sky' | 'emerald' | 'amber' | 'rose' | 'slate'

export interface CategoryMeta {
  label: string
  description: string
  icon: string
  tone: BadgeTone
}

export type RehberCategory = 'yeni-baslayanlar' | 'burokrasi' | 'kampus' | 'akademik'

export const REHBER_CATEGORIES: Record<RehberCategory, CategoryMeta> = {
  'yeni-baslayanlar': {
    label: 'Yeni Başlayanlar',
    description: 'Kayıt, kimlik kartı, OBS/BYS ve ilk hafta adımları.',
    icon: 'compass',
    tone: 'sky',
  },
  burokrasi: {
    label: 'Bürokrasi',
    description: 'Dilekçe, mazeret sınavı, izin ve resmi başvurular.',
    icon: 'file-text',
    tone: 'amber',
  },
  kampus: {
    label: 'Kampüs',
    description: 'Ulaşım, yemekhane, kütüphane ve kampüs imkanları.',
    icon: 'building',
    tone: 'emerald',
  },
  akademik: {
    label: 'Akademik',
    description: 'Ders seçimi, not sistemi, ÇAP/yandal ve staj süreçleri.',
    icon: 'school',
    tone: 'navy',
  },
}

export type BaglantiCategory = 'akademik' | 'kampus' | 'fakulte' | 'burokrasi'

export const BAGLANTI_CATEGORIES: Record<BaglantiCategory, CategoryMeta> = {
  akademik: {
    label: 'Akademik Sistemler',
    description: 'OBS, BYS, e-posta ve uzaktan eğitim portalları.',
    icon: 'book',
    tone: 'navy',
  },
  kampus: {
    label: 'Kampüs & Yaşam',
    description: 'Yemekhane, ulaşım, kütüphane ve sağlık hizmetleri.',
    icon: 'map-pin',
    tone: 'emerald',
  },
  fakulte: {
    label: 'Fakülte Duyuruları',
    description: 'Fakülte ve enstitü duyuru sayfaları.',
    icon: 'bell',
    tone: 'sky',
  },
  burokrasi: {
    label: 'Bürokrasi & Destek',
    description: 'Öğrenci işleri, burs ve danışma birimleri.',
    icon: 'lifebuoy',
    tone: 'amber',
  },
}

export type UygulamaFilter = 'all' | 'student-oss' | 'official' | 'web' | 'mobile-bot'

export const UYGULAMA_FILTERS: Record<UygulamaFilter, CategoryMeta> = {
  all: {
    label: 'Tümü',
    description: 'Tüm öğrenci araçları, resmi uygulamalar ve proje fikirleri.',
    icon: 'apps',
    tone: 'slate',
  },
  'student-oss': {
    label: 'Öğrenci Yapımı · Açık Kaynak',
    description: 'Gazi öğrencilerinin geliştirdiği açık kaynaklı araçlar ve fikirler.',
    icon: 'code',
    tone: 'sky',
  },
  official: {
    label: 'Resmi Uygulamalar',
    description: 'Gazi Üniversitesi tarafından sunulan resmi dijital uygulamalar.',
    icon: 'shield-check',
    tone: 'navy',
  },
  web: {
    label: 'Web Araçları',
    description: 'Tarayıcı üzerinden doğrudan kullanılan araçlar.',
    icon: 'world',
    tone: 'emerald',
  },
  'mobile-bot': {
    label: 'Mobil & Botlar',
    description: 'iOS, Android ve bildirim/Telegram botları.',
    icon: 'device-mobile',
    tone: 'amber',
  },
}

export type UygulamaStatus = 'aktif' | 'gelistiriliyor' | 'fikir'

export const UYGULAMA_STATUSES: Record<UygulamaStatus, CategoryMeta> = {
  aktif: {
    label: 'Aktif',
    description: 'Kullanıma hazır ve güncel.',
    icon: 'circle-check',
    tone: 'emerald',
  },
  gelistiriliyor: {
    label: 'Geliştiriliyor',
    description: 'Aktif olarak geliştirilmekte, katkı kabul ediyor.',
    icon: 'hammer',
    tone: 'sky',
  },
  fikir: {
    label: 'Fikir Aşamasında',
    description: 'Geliştirici ve katkıcı arayan proje fikri.',
    icon: 'bulb',
    tone: 'amber',
  },
}

export interface ReportTypeMeta extends CategoryMeta {
  issueLabel: string
  topicPlaceholder: string
}

export const REPORT_TYPE_META: Record<ReportType, ReportTypeMeta> = {
  'error-report': {
    label: 'Hata Bildir',
    description: 'Yanlış, eksik veya güncelliğini yitirmiş bir rehber bilgisini bildirin.',
    icon: 'alert-triangle',
    tone: 'rose',
    issueLabel: 'hata-bildirimi',
    topicPlaceholder: 'Örn: Mazeret sınavı dilekçe süresi',
  },
  'info-suggestion': {
    label: 'Yeni Bilgi Öner',
    description: 'Yeni bir rehber başlığı, topluluk güncellemesi veya kampüs ipucu önerin.',
    icon: 'info-circle',
    tone: 'sky',
    issueLabel: 'bilgi-onerisi',
    topicPlaceholder: 'Örn: Mühendislik Fakültesi kütüphane saatleri',
  },
  'broken-link': {
    label: 'Kırık Link Bildir',
    description: 'Açılmayan veya adresi değişmiş resmi üniversite bağlantısını bildirin.',
    icon: 'link-off',
    tone: 'amber',
    issueLabel: 'kirik-link',
    topicPlaceholder: 'Örn: BYS giriş bağlantısı açılmıyor',
  },
  'app-suggestion': {
    label: 'Uygulama / Fikir Öner',
    description: 'Öğrenci yapımı açık kaynak aracınızı veya proje fikrinizi vitrine ekleyin.',
    icon: 'rocket',
    tone: 'emerald',
    issueLabel: 'uygulama-onerisi',
    topicPlaceholder: 'Örn: Gazi Yemekhane Takip Botu',
  },
}

export type UygulamaPlatform = 'web' | 'ios' | 'android' | 'telegram' | 'rss' | 'email'

export const PLATFORM_LABELS: Record<UygulamaPlatform, CategoryMeta> = {
  web: {
    label: 'Web',
    description: 'Tarayıcı üzerinden erişim',
    icon: 'world',
    tone: 'sky',
  },
  ios: {
    label: 'iOS',
    description: 'Apple iOS uygulaması',
    icon: 'brand-apple',
    tone: 'slate',
  },
  android: {
    label: 'Android',
    description: 'Google Android uygulaması',
    icon: 'brand-android',
    tone: 'emerald',
  },
  telegram: {
    label: 'Telegram',
    description: 'Telegram botu veya kanalı',
    icon: 'brand-telegram',
    tone: 'sky',
  },
  rss: {
    label: 'RSS',
    description: 'RSS duyuru akışı',
    icon: 'rss',
    tone: 'amber',
  },
  email: {
    label: 'E-posta',
    description: 'E-posta bildirimi',
    icon: 'mail',
    tone: 'navy',
  },
}
