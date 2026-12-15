import { queryOptions } from '@tanstack/react-query'
import { ROLE_QUERY_STALE_TIME_MS } from '../../constants/rbac.constant.ts'
import { roleKeys } from './role.keys.ts'
import { getPermissions, getRoleById, getRoles } from './role.service.ts'

export function roleListQueryOptions(enabled = true) {
  return queryOptions({
    queryKey: roleKeys.lists(),
    queryFn: ({ signal }) => getRoles(signal),
    staleTime: ROLE_QUERY_STALE_TIME_MS.ROLES,
    enabled,
  })
}

export function roleDetailQueryOptions(id: string | null, enabled = true) {
  const normalizedId = id?.trim() ?? ''

  return queryOptions({
    queryKey: roleKeys.detail(normalizedId),
    queryFn: ({ signal }) => getRoleById(normalizedId, signal),
    staleTime: ROLE_QUERY_STALE_TIME_MS.ROLES,
    enabled: enabled && normalizedId.length > 0,
  })
}

export function permissionListQueryOptions(enabled = true) {
  return queryOptions({
    queryKey: roleKeys.permissions(),
    queryFn: ({ signal }) => getPermissions(signal),
    staleTime: ROLE_QUERY_STALE_TIME_MS.PERMISSIONS,
    enabled,
  })
}
