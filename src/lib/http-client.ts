import axios from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'
import {
  API_ENDPOINTS,
  AUTH_PUBLIC_ENDPOINTS,
  AUTH_REFRESH_EXCLUDED_ENDPOINTS,
  HTTP_AUTH_SCHEME,
  HTTP_CLIENT_CONFIG,
  HTTP_HEADER,
  HTTP_STATUS,
} from '../constants/api.constant.ts'
import { AUTH_ERROR_CODES } from '../constants/auth-validation.constant.ts'
import { ENV } from '../constants/env.constant.ts'
import type { ApiSuccessResponse } from '../types/api.type.ts'
import type { AuthTokenPair } from '../types/auth.type.ts'
import { getApiErrorMessage, parseApiError } from './api-error.ts'
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  hasStoredTokens,
  setAuthTokens,
} from './auth-token.ts'

declare module 'axios' {
  export interface InternalAxiosRequestConfig {
    hasRetriedAuth?: boolean
  }
}

const REFRESH_LOCK_NAME = 'react-project-base:auth-refresh'
const TRAILING_SLASHES_PATTERN = /\/+$/

export const AuthSessionExpiredReason = {
  REFRESH_FAILED: 'refresh_failed',
  USER_DEACTIVATED: 'user_deactivated',
} as const

export type AuthSessionExpiredReason =
  (typeof AuthSessionExpiredReason)[keyof typeof AuthSessionExpiredReason]

export type AuthSessionExpiredListener = (
  reason: AuthSessionExpiredReason,
  serverMessage: string | null,
) => void

let activeRefreshPromise: Promise<AuthTokenPair> | null = null
let authSessionExpiredListener: AuthSessionExpiredListener | null = null
let authSessionEpoch = 0

export function registerAuthSessionExpiredListener(
  listener: AuthSessionExpiredListener | null,
): void {
  authSessionExpiredListener = listener
}

// Đánh dấu phiên đã thay đổi chủ động (login, logout, storage sync) để vô hiệu hóa các refresh cũ đang bay
export function bumpAuthSessionEpoch(): void {
  authSessionEpoch += 1
}

function notifySessionExpired(
  reason: AuthSessionExpiredReason,
  serverMessage: string | null,
): void {
  const hadTokens = hasStoredTokens()
  authSessionEpoch += 1
  clearAuthTokens()

  if (hadTokens) {
    authSessionExpiredListener?.(reason, serverMessage)
  }
}

function setAuthorizationHeader(config: InternalAxiosRequestConfig, accessToken: string): void {
  config.headers.set(HTTP_HEADER.AUTHORIZATION, `${HTTP_AUTH_SCHEME.BEARER} ${accessToken}`)
}

function normalizeEndpointPath(url: string): string {
  const baseWithSlash = `${ENV.API_BASE_URL}/`
  const resolvedUrl = new URL(url, baseWithSlash)
  const baseUrl = new URL(baseWithSlash)
  const pathname = resolvedUrl.pathname.replace(TRAILING_SLASHES_PATTERN, '')
  const basePathname = baseUrl.pathname.replace(TRAILING_SLASHES_PATTERN, '')

  if (basePathname.length > 0 && pathname.startsWith(basePathname)) {
    const relativePath = pathname.slice(basePathname.length)
    return relativePath.length > 0 ? relativePath : '/'
  }

  return pathname.length > 0 ? pathname : '/'
}

function matchesEndpointList(url: string | undefined, endpoints: readonly string[]): boolean {
  if (!url) {
    return false
  }

  return endpoints.includes(normalizeEndpointPath(url))
}

function isAuthRejectionError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false
  }

  const status = error.response?.status
  if (status === undefined) {
    return false
  }

  if (
    status === HTTP_STATUS.UNAUTHORIZED ||
    status === HTTP_STATUS.BAD_REQUEST ||
    status === HTTP_STATUS.UNPROCESSABLE_ENTITY
  ) {
    return true
  }

  if (status === HTTP_STATUS.FORBIDDEN) {
    const apiError = parseApiError(error)
    return apiError?.errorCode === AUTH_ERROR_CODES.USER_DEACTIVATED
  }

  return false
}

async function runWithCrossTabRefreshLock<TResult>(task: () => Promise<TResult>): Promise<TResult> {
  if (typeof navigator !== 'undefined' && typeof navigator.locks?.request === 'function') {
    return navigator.locks.request(REFRESH_LOCK_NAME, task)
  }

  return task()
}

const sharedAxiosConfig = {
  baseURL: ENV.API_BASE_URL,
  timeout: HTTP_CLIENT_CONFIG.TIMEOUT_MS,
  headers: {
    [HTTP_HEADER.CONTENT_TYPE]: HTTP_CLIENT_CONFIG.JSON_CONTENT_TYPE,
  },
}

const refreshHttpClient = axios.create(sharedAxiosConfig)

function requestSingleFlightRefresh(usedRefreshToken: string): Promise<AuthTokenPair> {
  if (activeRefreshPromise !== null) {
    return activeRefreshPromise
  }

  const requestEpoch = authSessionEpoch
  const currentRefreshPromise = runWithCrossTabRefreshLock(async () => {
    if (authSessionEpoch !== requestEpoch) {
      throw new Error('Authentication session changed during token refresh')
    }

    const latestRefreshToken = getRefreshToken()
    const latestAccessToken = getAccessToken()

    if (latestRefreshToken === null) {
      throw new Error('Authentication session was cleared before token refresh')
    }

    // Tab khác đã rotate token thành công trong lúc chờ lock
    if (latestRefreshToken !== usedRefreshToken && latestAccessToken !== null) {
      return {
        accessToken: latestAccessToken,
        refreshToken: latestRefreshToken,
      }
    }

    try {
      const response = await refreshHttpClient.post<ApiSuccessResponse<AuthTokenPair>>(
        API_ENDPOINTS.AUTH.REFRESH,
        { refreshToken: latestRefreshToken },
      )
      const nextTokens = response.data.data

      if (authSessionEpoch !== requestEpoch) {
        throw new Error('Authentication session changed before persisting refreshed tokens')
      }

      setAuthTokens(nextTokens)
      return nextTokens
    } catch (refreshError: unknown) {
      if (authSessionEpoch === requestEpoch && isAuthRejectionError(refreshError)) {
        const apiError = parseApiError(refreshError)
        const reason =
          apiError?.errorCode === AUTH_ERROR_CODES.USER_DEACTIVATED
            ? AuthSessionExpiredReason.USER_DEACTIVATED
            : AuthSessionExpiredReason.REFRESH_FAILED

        notifySessionExpired(reason, getApiErrorMessage(refreshError))
      }

      throw refreshError
    }
  }).finally(() => {
    if (activeRefreshPromise === currentRefreshPromise) {
      activeRefreshPromise = null
    }
  })

  activeRefreshPromise = currentRefreshPromise
  return currentRefreshPromise
}

export const httpClient = axios.create(sharedAxiosConfig)

httpClient.interceptors.request.use((config) => {
  if (matchesEndpointList(config.url, AUTH_PUBLIC_ENDPOINTS)) {
    return config
  }

  const accessToken = getAccessToken()
  if (accessToken && !config.headers.has(HTTP_HEADER.AUTHORIZATION)) {
    setAuthorizationHeader(config, accessToken)
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      throw error
    }

    const originalRequest = error.config
    const status = error.response?.status

    if (
      status === HTTP_STATUS.FORBIDDEN &&
      !matchesEndpointList(originalRequest?.url, AUTH_REFRESH_EXCLUDED_ENDPOINTS)
    ) {
      const apiError = parseApiError(error)
      if (apiError?.errorCode === AUTH_ERROR_CODES.USER_DEACTIVATED) {
        notifySessionExpired(AuthSessionExpiredReason.USER_DEACTIVATED, getApiErrorMessage(error))
      }

      throw error
    }

    if (
      status !== HTTP_STATUS.UNAUTHORIZED ||
      !originalRequest ||
      originalRequest.hasRetriedAuth ||
      matchesEndpointList(originalRequest.url, AUTH_REFRESH_EXCLUDED_ENDPOINTS)
    ) {
      throw error
    }

    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      if (getAccessToken() !== null) {
        notifySessionExpired(AuthSessionExpiredReason.REFRESH_FAILED, getApiErrorMessage(error))
      }

      throw error
    }

    originalRequest.hasRetriedAuth = true

    const currentAccessToken = getAccessToken()
    const requestAuthHeader = originalRequest.headers.get(HTTP_HEADER.AUTHORIZATION)
    if (
      currentAccessToken !== null &&
      requestAuthHeader !== `${HTTP_AUTH_SCHEME.BEARER} ${currentAccessToken}`
    ) {
      setAuthorizationHeader(originalRequest, currentAccessToken)
      return httpClient(originalRequest)
    }

    const nextTokens = await requestSingleFlightRefresh(refreshToken)
    setAuthorizationHeader(originalRequest, nextTokens.accessToken)

    return httpClient(originalRequest)
  },
)
