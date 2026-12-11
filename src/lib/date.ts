import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import { AUTH_FIELD_LIMITS } from '../constants/auth-validation.constant.ts'
import {
  CALENDAR_DATE_PATTERN,
  CALENDAR_MONTH_OFFSET,
  DATE_FORMATS,
} from '../constants/date.constant.ts'

export interface CalendarDateParts {
  year: number
  month: number
  day: number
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

export function formatDayjsToApiDate(value: Dayjs | null): string | null {
  if (!value || !value.isValid()) {
    return null
  }

  return value.format(DATE_FORMATS.API)
}

export function isDateOutsideBirthRange(current: Dayjs): boolean {
  const isBeforeMinYear = current.year() < AUTH_FIELD_LIMITS.DATE_OF_BIRTH_MIN_YEAR
  const isAfterToday = current.isAfter(dayjs().endOf('day'))

  return isBeforeMinYear || isAfterToday
}
