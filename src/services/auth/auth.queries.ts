import { queryOptions } from '@tanstack/react-query'
import {
  OAUTH_ACCOUNTS_STALE_TIME_MS,
  OAUTH_PROVIDERS_STALE_TIME_MS,
} from '../../constants/oauth.constant.ts'
import { authKeys } from './auth.keys.ts'
import {
  getConnectedOAuthAccounts,
  getCurrentUser,
  getEnabledOAuthProviders,
} from './auth.service.ts'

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

export function oauthProvidersQueryOptions() {
  return queryOptions({
    queryKey: authKeys.oauthProviders(),
    queryFn: ({ signal }) => getEnabledOAuthProviders(signal),
    staleTime: OAUTH_PROVIDERS_STALE_TIME_MS,
  })
}

export function oauthAccountsQueryOptions(enabled = true) {
  return queryOptions({
    queryKey: authKeys.oauthAccounts(),
    queryFn: ({ signal }) => getConnectedOAuthAccounts(signal),
    staleTime: OAUTH_ACCOUNTS_STALE_TIME_MS,
    enabled,
  })
}
