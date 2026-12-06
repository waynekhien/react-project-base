import { queryOptions } from '@tanstack/react-query'
import { authKeys } from './auth.keys.ts'
import { getCurrentUser } from './auth.service.ts'

const AUTH_ME_STALE_TIME_MS = 5 * 60 * 1000

export function authMeQueryOptions(enabled = true) {
  return queryOptions({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => getCurrentUser(signal),
    staleTime: AUTH_ME_STALE_TIME_MS,
    enabled,
    retry: false,
  })
}
