import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import {
  AppLocale,
  DEFAULT_LOCALE,
  I18N_NAMESPACES,
  I18N_NAMESPACE_LIST,
  SUPPORTED_LOCALES,
} from '../constants/i18n.constant.ts'
import { LAYOUT_SETTINGS_STORAGE_KEY } from '../constants/layout-settings.constant.ts'
import enAccount from '../locales/en/account.json'
import enAuth from '../locales/en/auth.json'
import enCommon from '../locales/en/common.json'
import enSettings from '../locales/en/settings.json'
import enValidation from '../locales/en/validation.json'
import viAccount from '../locales/vi/account.json'
import viAuth from '../locales/vi/auth.json'
import viCommon from '../locales/vi/common.json'
import viSettings from '../locales/vi/settings.json'
import viValidation from '../locales/vi/validation.json'

const EN_RESOURCES = {
  [I18N_NAMESPACES.COMMON]: enCommon,
  [I18N_NAMESPACES.AUTH]: enAuth,
  [I18N_NAMESPACES.ACCOUNT]: enAccount,
  [I18N_NAMESPACES.SETTINGS]: enSettings,
  [I18N_NAMESPACES.VALIDATION]: enValidation,
} as const

type LocaleResourceBundle = typeof EN_RESOURCES

const VI_RESOURCES: LocaleResourceBundle = {
  [I18N_NAMESPACES.COMMON]: viCommon,
  [I18N_NAMESPACES.AUTH]: viAuth,
  [I18N_NAMESPACES.ACCOUNT]: viAccount,
  [I18N_NAMESPACES.SETTINGS]: viSettings,
  [I18N_NAMESPACES.VALIDATION]: viValidation,
}

export const I18N_RESOURCES = {
  [AppLocale.EN]: EN_RESOURCES,
  [AppLocale.VI]: VI_RESOURCES,
} as const

const SUPPORTED_LOCALE_VALUES: readonly string[] = SUPPORTED_LOCALES

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && SUPPORTED_LOCALE_VALUES.includes(value)
}

function readInitialLocale(): AppLocale {
  if (typeof window === 'undefined') {
    return DEFAULT_LOCALE
  }

  const storedValue = window.localStorage.getItem(LAYOUT_SETTINGS_STORAGE_KEY)
  if (storedValue === null) {
    return DEFAULT_LOCALE
  }

  try {
    const parsed: unknown = JSON.parse(storedValue)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      !Array.isArray(parsed) &&
      'locale' in parsed &&
      isAppLocale(parsed.locale)
    ) {
      return parsed.locale
    }

    return DEFAULT_LOCALE
  } catch (error: unknown) {
    console.error('[i18n] Failed to parse saved locale from layout settings:', error)
    throw new Error('Failed to parse saved locale from localStorage', { cause: error })
  }
}

export function getCurrentLocale(): AppLocale {
  const activeLanguage = i18n.resolvedLanguage ?? i18n.language
  if (isAppLocale(activeLanguage)) {
    return activeLanguage
  }

  const baseLanguage = activeLanguage?.split('-')[0]?.toLowerCase()
  return isAppLocale(baseLanguage) ? baseLanguage : DEFAULT_LOCALE
}

void i18n.use(initReactI18next).init({
  resources: I18N_RESOURCES,
  lng: readInitialLocale(),
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: [...SUPPORTED_LOCALES],
  ns: [...I18N_NAMESPACE_LIST],
  defaultNS: I18N_NAMESPACES.COMMON,
  returnNull: false,
  initAsync: false,
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
