import { useQueryStates } from 'nuqs'
import type {
  Nullable,
  Options,
  UseQueryStatesKeysMap,
  UseQueryStatesOptions,
  Values,
} from 'nuqs'
import { useCallback, useMemo } from 'react'

export interface UseFilterOptions<TKeyMap extends UseQueryStatesKeysMap>
  extends Partial<UseQueryStatesOptions<TKeyMap>> {
  // Các khóa không tính vào trạng thái đang lọc (ví dụ: 'page', 'pageSize')
  excludedActiveKeys?: readonly (keyof TKeyMap)[]
  // Các khóa tự động đặt lại về mặc định khi filter khác thay đổi (ví dụ: 'page')
  resetOnChangeKeys?: readonly (keyof TKeyMap)[]
}

export interface UseFilterResult<TKeyMap extends UseQueryStatesKeysMap> {
  filters: Values<TKeyMap>
  hasActiveFilters: boolean
  activeFilterCount: number
  setFilter: <TKey extends keyof TKeyMap>(
    key: TKey,
    value: Values<TKeyMap>[TKey] | null,
    options?: Options,
  ) => Promise<URLSearchParams>
  setFilters: (
    values: Partial<Nullable<Values<TKeyMap>>>,
    options?: Options,
  ) => Promise<URLSearchParams>
  resetFilter: <TKey extends keyof TKeyMap>(
    key: TKey,
    options?: Options,
  ) => Promise<URLSearchParams>
  resetFilters: (options?: Options) => Promise<URLSearchParams>
}

interface ParsedDefaultInfo {
  hasDefault: boolean
  defaultValue: unknown
}

function getParserDefaultInfo(parser: unknown): ParsedDefaultInfo {
  if (typeof parser === 'object' && parser !== null && 'defaultValue' in parser) {
    return {
      hasDefault: true,
      defaultValue: parser.defaultValue,
    }
  }

  return {
    hasDefault: false,
    defaultValue: null,
  }
}

function isSameFilterValue(currentValue: unknown, defaultValue: unknown): boolean {
  if (Object.is(currentValue, defaultValue)) {
    return true
  }

  if (typeof currentValue === 'string' && defaultValue === '') {
    return currentValue.trim().length === 0
  }

  if (currentValue instanceof Date && defaultValue instanceof Date) {
    return currentValue.getTime() === defaultValue.getTime()
  }

  if (Array.isArray(currentValue) && Array.isArray(defaultValue)) {
    if (currentValue.length !== defaultValue.length) {
      return false
    }

    return currentValue.every((item, index) => isSameFilterValue(item, defaultValue[index]))
  }

  if (
    typeof currentValue === 'object' &&
    currentValue !== null &&
    typeof defaultValue === 'object' &&
    defaultValue !== null
  ) {
    return JSON.stringify(currentValue) === JSON.stringify(defaultValue)
  }

  return false
}

function isFilterEntryActive(currentValue: unknown, parser: unknown): boolean {
  const { hasDefault, defaultValue } = getParserDefaultInfo(parser)

  if (hasDefault && defaultValue !== undefined) {
    return !isSameFilterValue(currentValue, defaultValue)
  }

  if (currentValue === null || currentValue === undefined) {
    return false
  }

  if (typeof currentValue === 'string') {
    return currentValue.trim().length > 0
  }

  if (Array.isArray(currentValue)) {
    return currentValue.length > 0
  }

  return true
}

// Hook dùng chung quản lý bộ lọc trên URL qua nuqs cho toàn hệ thống (hỗ trợ cả lọc client & phân trang server)
export function useFilter<TKeyMap extends UseQueryStatesKeysMap>(
  parsers: TKeyMap,
  options?: UseFilterOptions<TKeyMap>,
): UseFilterResult<TKeyMap> {
  const {
    excludedActiveKeys,
    resetOnChangeKeys,
    clearOnDefault = true,
    ...queryStateOptions
  } = options ?? {}

  const [filters, setQueryStates] = useQueryStates(parsers, {
    clearOnDefault,
    ...queryStateOptions,
  })

  const excludedKeySet = useMemo(
    () => new Set<string>((excludedActiveKeys ?? []).map((key) => String(key))),
    [excludedActiveKeys],
  )

  const activeFilterCount = useMemo(() => {
    const filterValueMap = new Map<string, unknown>(Object.entries(filters))
    let count = 0

    for (const [key, parser] of Object.entries(parsers)) {
      if (excludedKeySet.has(key)) {
        continue
      }

      if (isFilterEntryActive(filterValueMap.get(key), parser)) {
        count += 1
      }
    }

    return count
  }, [excludedKeySet, filters, parsers])

  const hasActiveFilters = activeFilterCount > 0

  const setFilters = useCallback(
    (
      values: Partial<Nullable<Values<TKeyMap>>>,
      callOptions?: Options,
    ): Promise<URLSearchParams> => {
      if (!resetOnChangeKeys || resetOnChangeKeys.length === 0) {
        return setQueryStates(values, callOptions)
      }

      const nextValues: Partial<Nullable<Values<TKeyMap>>> = { ...values }
      const updatedKeys = Object.keys(values)
      const hasNonResetKeyChange = updatedKeys.some(
        (updatedKey) => !resetOnChangeKeys.some((resetKey) => String(resetKey) === updatedKey),
      )

      if (hasNonResetKeyChange) {
        for (const resetKey of resetOnChangeKeys) {
          if (!(resetKey in values)) {
            nextValues[resetKey] = null
          }
        }
      }

      return setQueryStates(nextValues, callOptions)
    },
    [resetOnChangeKeys, setQueryStates],
  )

  const setFilter = useCallback(
    <TKey extends keyof TKeyMap>(
      key: TKey,
      value: Values<TKeyMap>[TKey] | null,
      callOptions?: Options,
    ): Promise<URLSearchParams> => {
      const nextValues: Partial<Nullable<Values<TKeyMap>>> = {}
      nextValues[key] = value
      return setFilters(nextValues, callOptions)
    },
    [setFilters],
  )

  const resetFilter = useCallback(
    <TKey extends keyof TKeyMap>(
      key: TKey,
      callOptions?: Options,
    ): Promise<URLSearchParams> => setFilter(key, null, callOptions),
    [setFilter],
  )

  const resetFilters = useCallback(
    (callOptions?: Options): Promise<URLSearchParams> => setQueryStates(null, callOptions),
    [setQueryStates],
  )

  return {
    filters,
    hasActiveFilters,
    activeFilterCount,
    setFilter,
    setFilters,
    resetFilter,
    resetFilters,
  }
}
