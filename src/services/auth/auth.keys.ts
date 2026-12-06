import { QUERY_KEY_RESOURCE, QUERY_KEY_SCOPE } from '../../constants/query-key.constant.ts'

export const authKeys = {
  all: [QUERY_KEY_RESOURCE.AUTH] as const,
  me: () => [...authKeys.all, QUERY_KEY_SCOPE.ME] as const,
}
