import { QUERY_KEY_RESOURCE, QUERY_KEY_SCOPE } from '../../constants/query-key.constant.ts'

export const authKeys = {
  all: [QUERY_KEY_RESOURCE.AUTH] as const,
  me: () => [...authKeys.all, QUERY_KEY_SCOPE.ME] as const,
  oauthProviders: () => [...authKeys.all, QUERY_KEY_SCOPE.OAUTH_PROVIDERS] as const,
  oauthAccounts: () => [...authKeys.all, QUERY_KEY_SCOPE.OAUTH_ACCOUNTS] as const,
}
