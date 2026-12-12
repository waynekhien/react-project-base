import dayjs from 'dayjs'
import type { ConfigType, Dayjs } from 'dayjs'
import 'dayjs/locale/en'
import 'dayjs/locale/vi'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { AUTH_FIELD_LIMITS } from '../constants/auth-validation.constant.ts'
import {
  CALENDAR_DATE_PATTERN,
  CALENDAR_MONTH_OFFSET,
  DATE_EMPTY_FALLBACK,
  DATE_FORMATS,
  DATE_LOCALE,
} from '../constants/date.constant.ts'
import type { DateFormat } from '../constants/date.constant.ts'
import type { AppLocale } from '../constants/i18n.constant.ts'

dayjs.extend(customParseFormat)
dayjs.locale(DATE_LOCALE)

export type { Dayjs }
export type DateInput = ConfigType

export interface CalendarDateParts {
  year: number
  month: number
  day: number
}

export function configureDateLocale(locale: AppLocale = DATE_LOCALE): void {
  dayjs.locale(locale)
}

export function parseCalendarDate(value: string): CalendarDateParts | null {
  const match = CALENDAR_DATE_PATTERN.exec(value)
  if (!match) {
    return null
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const monthIndex = month - CALENDAR_MONTH_OFFSET
  const localDate = new Date(year, monthIndex, day)

  const isExactCalendarDate =
    localDate.getFullYear() === year &&
    localDate.getMonth() === monthIndex &&
    localDate.getDate() === day

  if (!isExactCalendarDate) {
    return null
  }

  return { year, month, day }
}

export function isCalendarDateInFuture(date: CalendarDateParts): boolean {
  const now = new Date()
  const targetTimestamp = new Date(
    date.year,
    date.month - CALENDAR_MONTH_OFFSET,
    date.day,
  ).getTime()
  const todayTimestamp = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()

  return targetTimestamp > todayTimestamp
}

export function parseApiDateToDayjs(value: string | null): Dayjs | null {
  if (!value) {
    return null
  }

  const parsedDate = parseCalendarDate(value)
  if (!parsedDate) {
    return null
  }

  return dayjs(
    new Date(parsedDate.year, parsedDate.month - CALENDAR_MONTH_OFFSET, parsedDate.day),
  )
}

export function parseDateToDayjs(value: DateInput, inputFormat?: DateFormat): Dayjs | null {
  if (value === null || value === undefined) {
    return null
  }

  if (typeof value === 'string') {
    const trimmedValue = value.trim()
    if (trimmedValue.length === 0) {
      return null
    }

    if (inputFormat !== undefined) {
      const strictParsed = dayjs(trimmedValue, inputFormat, true)
      return strictParsed.isValid() ? strictParsed : null
    }

    const calendarDate = parseCalendarDate(trimmedValue)
    if (calendarDate) {
      return dayjs(
        new Date(calendarDate.year, calendarDate.month - CALENDAR_MONTH_OFFSET, calendarDate.day),
      )
    }

    const parsed = dayjs(trimmedValue)
    return parsed.isValid() ? parsed : null
  }

  const parsed = dayjs(value)
  return parsed.isValid() ? parsed : null
}

export function formatDate(
  value: DateInput,
  format: DateFormat = DATE_FORMATS.DISPLAY_DATE,
  fallback: string = DATE_EMPTY_FALLBACK,
): string {
  const parsedDate = parseDateToDayjs(value)
  if (!parsedDate) {
    return fallback
  }

  return parsedDate.format(format)
}

export function formatDayjs(
  value: Dayjs | null,
  format: DateFormat = DATE_FORMATS.API_DATE,
): string | null {
  if (!value || !value.isValid()) {
    return null
  }

  return value.format(format)
}

export function formatDayjsToApiDate(value: Dayjs | null): string | null {
  return formatDayjs(value, DATE_FORMATS.API_DATE)
}

export function getCurrentDateFormatted(format: DateFormat = DATE_FORMATS.DISPLAY_DATE): string {
  return dayjs().format(format)
}

export function isDateAfterToday(current: Dayjs): boolean {
  return current.isAfter(dayjs().endOf('day'))
}

export function isDateBeforeToday(current: Dayjs): boolean {
  return current.isBefore(dayjs().startOf('day'))
}

export function isDateOutsideBirthRange(current: Dayjs): boolean {
  const isBeforeMinYear = current.year() < AUTH_FIELD_LIMITS.DATE_OF_BIRTH_MIN_YEAR
  return isBeforeMinYear || isDateAfterToday(current)
}
