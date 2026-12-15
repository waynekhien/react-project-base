import { parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs'
import { useCallback, useMemo } from 'react'
import {
  ROLE_FILTER_QUERY_KEYS,
  ROLE_FILTER_TYPE_LIST,
  RoleFilterType,
} from '../../constants/rbac.constant.ts'
import { filterBySearchQuery } from '../../lib/string.ts'
import type { RoleItem } from '../../types/role.type.ts'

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

// Hook quản lý bộ lọc URL (nuqs) và lọc danh sách vai trò client-side hỗ trợ tiếng Việt không dấu
export function useRolesFilter(roles: readonly RoleItem[]): UseRolesFilterResult {
  const [filterState, setFilterState] = useQueryStates(ROLE_FILTER_PARSERS)
  const searchQuery = filterState[ROLE_FILTER_QUERY_KEYS.SEARCH]
  const roleType = filterState[ROLE_FILTER_QUERY_KEYS.TYPE]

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

  const hasActiveFilters = searchQuery.trim().length > 0 || roleType !== RoleFilterType.ALL

  const setSearchQuery = useCallback(
    (value: string): void => {
      void setFilterState({
        [ROLE_FILTER_QUERY_KEYS.SEARCH]: value.length > 0 ? value : null,
      })
    },
    [setFilterState],
  )

  const setRoleType = useCallback(
    (value: RoleFilterType): void => {
      void setFilterState({
        [ROLE_FILTER_QUERY_KEYS.TYPE]: value === RoleFilterType.ALL ? null : value,
      })
    },
    [setFilterState],
  )

  const resetFilters = useCallback((): void => {
    void setFilterState({
      [ROLE_FILTER_QUERY_KEYS.SEARCH]: null,
      [ROLE_FILTER_QUERY_KEYS.TYPE]: null,
    })
  }, [setFilterState])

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
