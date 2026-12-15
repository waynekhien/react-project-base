import { QUERY_KEY_RESOURCE, QUERY_KEY_SCOPE } from '../../constants/query-key.constant.ts'

export const roleKeys = {
  all: [QUERY_KEY_RESOURCE.ROLES] as const,
  lists: () => [...roleKeys.all, QUERY_KEY_SCOPE.LIST] as const,
  details: () => [...roleKeys.all, QUERY_KEY_SCOPE.DETAIL] as const,
  detail: (id: string) => [...roleKeys.details(), id] as const,
  permissions: () => [QUERY_KEY_RESOURCE.PERMISSIONS, QUERY_KEY_SCOPE.LIST] as const,
}
