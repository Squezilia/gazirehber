import { z } from 'zod'

export const REPORT_TYPES = [
  'error-report',
  'info-suggestion',
  'broken-link',
  'app-suggestion',
] as const

export type ReportType = (typeof REPORT_TYPES)[number]

export const reportSchema = z.object({
  type: z.enum(REPORT_TYPES, {
    error: 'Lütfen geçerli bir bildirim türü seçin.',
  }),
  topic: z
    .string({ error: 'Konu veya sayfa adı gereklidir.' })
    .trim()
    .min(2, 'Konu veya sayfa adı en az 2 karakter olmalıdır.')
    .max(160, 'Konu veya sayfa adı en fazla 160 karakter olabilir.'),
  description: z
    .string({ error: 'Açıklama gereklidir.' })
    .trim()
    .min(15, 'Açıklama en az 15 karakter olmalıdır.')
    .max(3000, 'Açıklama en fazla 3000 karakter olabilir.'),
  contact: z
    .string()
    .trim()
    .max(120, 'İletişim bilgisi en fazla 120 karakter olabilir.')
    .optional()
    .or(z.literal('')),
  website: z
    .string()
    .max(0, 'Bildirim doğrulaması başarısız oldu. Lütfen sayfayı yenileyip tekrar deneyin.')
    .optional(),
  deviceFingerprint: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{16,128}$/i, 'Geçersiz cihaz imzası.')
    .optional(),
})

export type ReportInput = z.infer<typeof reportSchema>
