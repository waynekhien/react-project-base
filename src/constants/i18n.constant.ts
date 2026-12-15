export const AppLocale = {
  EN: 'en',
  VI: 'vi',
} as const

export type AppLocale = (typeof AppLocale)[keyof typeof AppLocale]

export const DEFAULT_LOCALE: AppLocale = AppLocale.EN

export const SUPPORTED_LOCALES: readonly AppLocale[] = [AppLocale.EN, AppLocale.VI]

export const I18N_NAMESPACES = {
  COMMON: 'common',
  AUTH: 'auth',
  ACCOUNT: 'account',
  ROLES: 'roles',
  SETTINGS: 'settings',
  VALIDATION: 'validation',
} as const

export type I18nNamespace = (typeof I18N_NAMESPACES)[keyof typeof I18N_NAMESPACES]

export const I18N_NAMESPACE_LIST: readonly I18nNamespace[] = Object.values(I18N_NAMESPACES)

export const LanguageDescriptionKey = {
  EN: 'language.options.en.description',
  VI: 'language.options.vi.description',
} as const

export type LanguageDescriptionKey =
  (typeof LanguageDescriptionKey)[keyof typeof LanguageDescriptionKey]

export const LANGUAGE_FLAG_ICONS: Record<AppLocale, string> = {
  [AppLocale.EN]: '/icon/flag-en.svg',
  [AppLocale.VI]: '/icon/flag-vi.svg',
} as const

export interface LanguageOption {
  value: AppLocale
  shortCode: string
  nativeLabel: string
  flagSrc: string
  descriptionKey: LanguageDescriptionKey
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  {
    value: AppLocale.EN,
    shortCode: 'EN',
    nativeLabel: 'English',
    flagSrc: LANGUAGE_FLAG_ICONS[AppLocale.EN],
    descriptionKey: LanguageDescriptionKey.EN,
  },
  {
    value: AppLocale.VI,
    shortCode: 'VI',
    nativeLabel: 'Tiếng Việt',
    flagSrc: LANGUAGE_FLAG_ICONS[AppLocale.VI],
    descriptionKey: LanguageDescriptionKey.VI,
  },
]
