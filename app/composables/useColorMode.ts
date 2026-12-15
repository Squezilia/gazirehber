export type ColorModePreference = 'light' | 'dark' | 'system'
export type ResolvedColorMode = 'light' | 'dark'

const STORAGE_KEY = 'gazirehber:color-mode'
const VALID_PREFERENCES = new Set<ColorModePreference>(['light', 'dark', 'system'])

let initialized = false
let mediaQuery: MediaQueryList | null = null

function readStoredPreference(): ColorModePreference {
  if (!import.meta.client)
    return 'system'

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw && VALID_PREFERENCES.has(raw as ColorModePreference)) {
      return raw as ColorModePreference
    }
  }
  catch {
    // Ignore storage access errors in private browsing
  }
  return 'system'
}

function resolveMode(pref: ColorModePreference): ResolvedColorMode {
  if (pref === 'dark')
    return 'dark'
  if (pref === 'light')
    return 'light'
  if (!import.meta.client)
    return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyToDocument(mode: ResolvedColorMode) {
  if (!import.meta.client)
    return
  const root = document.documentElement
  root.classList.toggle('dark', mode === 'dark')
  root.style.colorScheme = mode
}

export function useColorMode() {
  const preference = useState<ColorModePreference>('gazi-color-mode-pref', () => 'system')
  const resolved = useState<ResolvedColorMode>('gazi-color-mode-resolved', () => 'light')

  function sync(pref: ColorModePreference) {
    const nextResolved = resolveMode(pref)
    resolved.value = nextResolved
    applyToDocument(nextResolved)
  }

  function setPreference(next: ColorModePreference) {
    preference.value = next
    if (import.meta.client) {
      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      }
      catch {
        // Ignore storage write errors
      }
    }
    sync(next)
  }

  function init() {
    if (!import.meta.client)
      return

    const stored = readStoredPreference()
    preference.value = stored
    sync(stored)

    if (initialized)
      return
    initialized = true

    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = () => {
      if (preference.value === 'system') {
        sync('system')
      }
    }
    mediaQuery.addEventListener('change', onSystemChange)
  }

  return {
    preference: readonly(preference),
    resolved: readonly(resolved),
    setPreference,
    init,
  }
}
