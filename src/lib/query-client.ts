import { QueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { HTTP_STATUS } from '../constants/api.constant.ts'

const DEFAULT_STALE_TIME_MS = 60 * 1000
const MAX_QUERY_RETRY_COUNT = 1

const NON_RETRYABLE_STATUS_CODES: ReadonlySet<number> = new Set([
  HTTP_STATUS.BAD_REQUEST,
  HTTP_STATUS.UNAUTHORIZED,
  HTTP_STATUS.FORBIDDEN,
  HTTP_STATUS.NOT_FOUND,
  HTTP_STATUS.CONFLICT,
  HTTP_STATUS.UNPROCESSABLE_ENTITY,
])

function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_QUERY_RETRY_COUNT) {
    return false
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status !== undefined && NON_RETRYABLE_STATUS_CODES.has(status)) {
      return false
    }
  }

  return true
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: DEFAULT_STALE_TIME_MS,
      retry: shouldRetryQuery,
      refetchOnWindowFocus: false,
    },
  },
})
