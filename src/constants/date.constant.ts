import { DEFAULT_LOCALE } from './i18n.constant.ts'
import type { AppLocale } from './i18n.constant.ts'

export const DATE_LOCALE: AppLocale = DEFAULT_LOCALE

export const DATE_FORMATS = {
  // Chuẩn giao tiếp API / lưu trữ
  API_DATE: 'YYYY-MM-DD',
  API_MONTH: 'YYYY-MM',
  API_DATE_TIME: 'YYYY-MM-DD HH:mm:ss',
  API_ISO_DATE_TIME: 'YYYY-MM-DDTHH:mm:ssZ',

  // Chuẩn hiển thị ngày tháng
  DISPLAY_DATE: 'DD/MM/YYYY',
  DISPLAY_DATE_DASH: 'DD-MM-YYYY',
  DISPLAY_SHORT_DATE: 'DD/MM',
  DISPLAY_MONTH_YEAR: 'MM/YYYY',
  DISPLAY_MONTH_YEAR_DASH: 'MM-YYYY',
  DISPLAY_YEAR: 'YYYY',
  DISPLAY_FULL_DATE: 'dddd, DD/MM/YYYY',

  // Chuẩn hiển thị giờ & ngày giờ
  DISPLAY_TIME: 'HH:mm',
  DISPLAY_TIME_SECONDS: 'HH:mm:ss',
  DISPLAY_DATE_TIME: 'DD/MM/YYYY HH:mm',
  DISPLAY_DATE_TIME_SECONDS: 'DD/MM/YYYY HH:mm:ss',
  DISPLAY_DATE_TIME_DASH: 'DD-MM-YYYY HH:mm',
  DISPLAY_TIME_DATE: 'HH:mm DD/MM/YYYY',
} as const

export type DateFormat = (typeof DATE_FORMATS)[keyof typeof DATE_FORMATS]

export const CALENDAR_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
export const CALENDAR_MONTH_OFFSET = 1
export const DATE_EMPTY_FALLBACK = '—'
