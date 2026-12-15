/**
 * Deterministic, privacy-respecting client device fingerprint for anonymous
 * `/api/report` abuse protection. Produces a hex SHA-256 digest (or FNV-1a
 * fallback when SubtleCrypto is unavailable over plain HTTP).
 */

function fnv1aHex64(input: string): string {
  let h1 = 0x811C9DC5
  let h2 = 0x9E3779B9
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i)
    h1 ^= code
    h1 = Math.imul(h1, 0x01000193)
    h2 ^= code + (i & 0xFF)
    h2 = Math.imul(h2, 0x85EBCA6B)
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0')
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0')
  const part3 = ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0')
  const part4 = (Math.imul(h1 ^ 0x5BD1E995, h2 | 1) >>> 0).toString(16).padStart(8, '0')
  return `${part1}${part2}${part3}${part4}`
}

function collectDeviceSignals(): string {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'ssr'
  }

  let timeZone = ''
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  }
  catch {
    timeZone = ''
  }

  const nav = navigator as Navigator & { deviceMemory?: number }
  const scr = typeof screen !== 'undefined' ? screen : undefined

  const signals = [
    nav.userAgent || '',
    nav.language || '',
    Array.isArray(nav.languages) ? nav.languages.join(',') : '',
    nav.platform || '',
    String(nav.hardwareConcurrency ?? ''),
    String(nav.deviceMemory ?? ''),
    String(nav.maxTouchPoints ?? ''),
    String(scr?.width ?? ''),
    String(scr?.height ?? ''),
    String(scr?.colorDepth ?? ''),
    timeZone,
    String(new Date().getTimezoneOffset()),
  ]

  return signals.join('|')
}

export async function getDeviceFingerprint(): Promise<string | undefined> {
  if (typeof window === 'undefined') {
    return undefined
  }

  const payload = collectDeviceSignals()

  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    try {
      const encoded = new TextEncoder().encode(payload)
      const digest = await crypto.subtle.digest('SHA-256', encoded)
      return Array.from(new Uint8Array(digest))
        .map(byte => byte.toString(16).padStart(2, '0'))
        .join('')
    }
    catch {
      // Fallback below when subtle crypto is blocked in non-secure context
    }
  }

  return fnv1aHex64(payload)
}
