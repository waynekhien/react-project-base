import {
  DEFAULT_LAYOUT_SETTINGS,
  LAYOUT_SETTINGS_STORAGE_KEY,
} from '../constants/layout-settings.constant.ts'
import { LayoutMode, NavThemeMode, ToastPlacement } from '../types/layout-settings.type.ts'
import type { LayoutSettings } from '../types/layout-settings.type.ts'
import { isValidHexColor, normalizeHexColor } from './color.ts'
import { isAppLocale } from './locale.ts'

const LAYOUT_MODE_VALUES: readonly string[] = Object.values(LayoutMode)
const NAV_THEME_MODE_VALUES: readonly string[] = Object.values(NavThemeMode)
const TOAST_PLACEMENT_VALUES: readonly string[] = Object.values(ToastPlacement)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isLayoutMode(value: unknown): value is LayoutMode {
  return typeof value === 'string' && LAYOUT_MODE_VALUES.includes(value)
}

export function isNavThemeMode(value: unknown): value is NavThemeMode {
  return typeof value === 'string' && NAV_THEME_MODE_VALUES.includes(value)
}

function isToastPlacement(value: unknown): value is ToastPlacement {
  return typeof value === 'string' && TOAST_PLACEMENT_VALUES.includes(value)
}

function parseColorPrimary(value: unknown, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback
  }

  const normalized = normalizeHexColor(value)
  return isValidHexColor(normalized) ? normalized : fallback
}

export function parseLayoutSettings(rawData: unknown): LayoutSettings {
  if (!isRecord(rawData)) {
    return { ...DEFAULT_LAYOUT_SETTINGS }
  }

  return {
    layoutMode: isLayoutMode(rawData.layoutMode)
      ? rawData.layoutMode
      : DEFAULT_LAYOUT_SETTINGS.layoutMode,
    navTheme: isNavThemeMode(rawData.navTheme)
      ? rawData.navTheme
      : DEFAULT_LAYOUT_SETTINGS.navTheme,
    colorPrimary: parseColorPrimary(rawData.colorPrimary, DEFAULT_LAYOUT_SETTINGS.colorPrimary),
    toastPlacement: isToastPlacement(rawData.toastPlacement)
      ? rawData.toastPlacement
      : DEFAULT_LAYOUT_SETTINGS.toastPlacement,
    locale: isAppLocale(rawData.locale) ? rawData.locale : DEFAULT_LAYOUT_SETTINGS.locale,
  }
}

export function parseLayoutSettingsJson(storedValue: string | null): LayoutSettings {
  if (storedValue === null) {
    return { ...DEFAULT_LAYOUT_SETTINGS }
  }

  try {
    const parsed: unknown = JSON.parse(storedValue)
    return parseLayoutSettings(parsed)
  } catch (error: unknown) {
    console.error('[layout-settings] Failed to parse saved layout settings:', error)
    throw new Error('Failed to parse saved layout settings from localStorage', { cause: error })
  }
}

export function loadLayoutSettings(): LayoutSettings {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_LAYOUT_SETTINGS }
  }

  return parseLayoutSettingsJson(window.localStorage.getItem(LAYOUT_SETTINGS_STORAGE_KEY))
}

export function saveLayoutSettings(settings: LayoutSettings): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(LAYOUT_SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch (error: unknown) {
    console.error('[layout-settings] Failed to persist layout settings:', error)
    throw new Error('Failed to persist layout settings to localStorage', { cause: error })
  }
}

export function clearLayoutSettings(): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.removeItem(LAYOUT_SETTINGS_STORAGE_KEY)
  } catch (error: unknown) {
    console.error('[layout-settings] Failed to clear saved layout settings:', error)
    throw new Error('Failed to clear saved layout settings from localStorage', { cause: error })
  }
}

export function isDefaultLayoutSettings(settings: LayoutSettings): boolean {
  return (
    settings.layoutMode === DEFAULT_LAYOUT_SETTINGS.layoutMode &&
    settings.navTheme === DEFAULT_LAYOUT_SETTINGS.navTheme &&
    normalizeHexColor(settings.colorPrimary) ===
      normalizeHexColor(DEFAULT_LAYOUT_SETTINGS.colorPrimary) &&
    settings.toastPlacement === DEFAULT_LAYOUT_SETTINGS.toastPlacement
  )
}
