import { SUPPORTED_LOCALES } from '../constants/i18n.constant.ts'
import type { AppLocale } from '../constants/i18n.constant.ts'

const SUPPORTED_LOCALE_VALUES: readonly string[] = SUPPORTED_LOCALES

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && SUPPORTED_LOCALE_VALUES.includes(value)
}
