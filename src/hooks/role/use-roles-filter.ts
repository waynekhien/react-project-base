import { parseAsString, parseAsStringLiteral } from 'nuqs'
import { useCallback, useMemo } from 'react'
import {
  ROLE_FILTER_QUERY_KEYS,
  ROLE_FILTER_TYPE_LIST,
  RoleFilterType,
} from '../../constants/rbac.constant.ts'
import { filterBySearchQuery } from '../../lib/string.ts'
import type { RoleItem } from '../../types/role.type.ts'
import { useFilter } from '../common/use-filter.ts'

const ROLE_FILTER_PARSERS = {
  [ROLE_FILTER_QUERY_KEYS.SEARCH]: parseAsString.withDefault(''),
  [ROLE_FILTER_QUERY_KEYS.TYPE]: parseAsStringLiteral(ROLE_FILTER_TYPE_LIST).withDefault(
    RoleFilterType.ALL,
  ),
}

export interface UseRolesFilterResult {
  searchQuery: string
  roleType: RoleFilterType
  filteredRoles: RoleItem[]
  totalCount: number
  systemCount: number
  customCount: number
  hasActiveFilters: boolean
  setSearchQuery: (value: string) => void
  setRoleType: (value: RoleFilterType) => void
  resetFilters: () => void
}

function matchesRoleType(role: RoleItem, roleType: RoleFilterType): boolean {
  if (roleType === RoleFilterType.SYSTEM) {
    return role.isSystem
  }

  if (roleType === RoleFilterType.CUSTOM) {
    return !role.isSystem
  }

  return true
}

// Hook quản lý bộ lọc URL (dùng chung useFilter) và lọc danh sách vai trò client-side hỗ trợ tiếng Việt không dấu
export function useRolesFilter(roles: readonly RoleItem[]): UseRolesFilterResult {
  const {
    filters,
    hasActiveFilters,
    setFilter,
    resetFilters: clearFilters,
  } = useFilter(ROLE_FILTER_PARSERS)
  const searchQuery = filters[ROLE_FILTER_QUERY_KEYS.SEARCH]
  const roleType = filters[ROLE_FILTER_QUERY_KEYS.TYPE]

  const { totalCount, systemCount, customCount } = useMemo(() => {
    let systemTotal = 0
    for (const role of roles) {
      if (role.isSystem) {
        systemTotal += 1
      }
    }

    return {
      totalCount: roles.length,
      systemCount: systemTotal,
      customCount: roles.length - systemTotal,
    }
  }, [roles])

  const filteredRoles = useMemo(() => {
    const typeFiltered = roles.filter((role) => matchesRoleType(role, roleType))

    return filterBySearchQuery(typeFiltered, searchQuery, (role) => [
      role.name,
      role.code,
      role.description ?? '',
      ...role.permissions,
    ])
  }, [roleType, roles, searchQuery])

  const setSearchQuery = useCallback(
    (value: string): void => {
      void setFilter(ROLE_FILTER_QUERY_KEYS.SEARCH, value)
    },
    [setFilter],
  )

  const setRoleType = useCallback(
    (value: RoleFilterType): void => {
      void setFilter(ROLE_FILTER_QUERY_KEYS.TYPE, value)
    },
    [setFilter],
  )

  const resetFilters = useCallback((): void => {
    void clearFilters()
  }, [clearFilters])

  return {
    searchQuery,
    roleType,
    filteredRoles,
    totalCount,
    systemCount,
    customCount,
    hasActiveFilters,
    setSearchQuery,
    setRoleType,
    resetFilters,
  }
}
