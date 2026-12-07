import axios from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'
import {
  API_ENDPOINTS,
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
import { parseApiError } from './api-error.ts'
import { clearAuthTokens, getAccessToken, getRefreshToken, setAuthTokens } from './auth-token.ts'

declare module 'axios' {
  export interface InternalAxiosRequestConfig {
    hasRetriedAuth?: boolean
  }
}

export const AuthSessionExpiredReason = {
  REFRESH_FAILED: 'refresh_failed',
  USER_DEACTIVATED: 'user_deactivated',
} as const

export type AuthSessionExpiredReason =
  (typeof AuthSessionExpiredReason)[keyof typeof AuthSessionExpiredReason]

export type AuthSessionExpiredListener = (reason: AuthSessionExpiredReason) => void

let activeRefreshPromise: Promise<AuthTokenPair> | null = null
let authSessionExpiredListener: AuthSessionExpiredListener | null = null

export function registerAuthSessionExpiredListener(
  listener: AuthSessionExpiredListener | null,
): void {
  authSessionExpiredListener = listener
}

function notifySessionExpired(reason: AuthSessionExpiredReason): void {
  clearAuthTokens()
  authSessionExpiredListener?.(reason)
}

function setAuthorizationHeader(config: InternalAxiosRequestConfig, accessToken: string): void {
  config.headers.set(HTTP_HEADER.AUTHORIZATION, `${HTTP_AUTH_SCHEME.BEARER} ${accessToken}`)
}

function normalizeEndpointPath(url: string): string {
  const withoutQuery = url.split('?')[0] ?? ''
  const withoutBaseUrl = withoutQuery.startsWith(ENV.API_BASE_URL)
    ? withoutQuery.slice(ENV.API_BASE_URL.length)
    : withoutQuery

  return withoutBaseUrl.startsWith('/') ? withoutBaseUrl : `/${withoutBaseUrl}`
}

function isRefreshExcludedUrl(url: string | undefined): boolean {
  if (!url) {
    return false
  }

  const normalizedPath = normalizeEndpointPath(url)
  return AUTH_REFRESH_EXCLUDED_ENDPOINTS.some(
    (endpoint) => normalizedPath === endpoint || normalizedPath.endsWith(endpoint),
  )
}

const sharedAxiosConfig = {
  baseURL: ENV.API_BASE_URL,
  timeout: HTTP_CLIENT_CONFIG.TIMEOUT_MS,
  headers: {
    [HTTP_HEADER.CONTENT_TYPE]: HTTP_CLIENT_CONFIG.JSON_CONTENT_TYPE,
  },
}

const refreshHttpClient = axios.create(sharedAxiosConfig)

function requestSingleFlightRefresh(refreshToken: string): Promise<AuthTokenPair> {
  if (activeRefreshPromise !== null) {
    return activeRefreshPromise
  }

  const currentRefreshPromise = refreshHttpClient
    .post<ApiSuccessResponse<AuthTokenPair>>(API_ENDPOINTS.AUTH.REFRESH, { refreshToken })
    .then((response) => {
      const nextTokens = response.data.data
      setAuthTokens(nextTokens)
      return nextTokens
    })
    .catch((refreshError: unknown) => {
      const apiError = parseApiError(refreshError)
      const reason =
        apiError?.errorCode === AUTH_ERROR_CODES.USER_DEACTIVATED
          ? AuthSessionExpiredReason.USER_DEACTIVATED
          : AuthSessionExpiredReason.REFRESH_FAILED

      notifySessionExpired(reason)
      throw refreshError
    })
    .finally(() => {
      if (activeRefreshPromise === currentRefreshPromise) {
        activeRefreshPromise = null
      }
    })

  activeRefreshPromise = currentRefreshPromise
  return currentRefreshPromise
}

export const httpClient = axios.create(sharedAxiosConfig)

httpClient.interceptors.request.use((config) => {
  if (isRefreshExcludedUrl(config.url)) {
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

    if (status === HTTP_STATUS.FORBIDDEN && !isRefreshExcludedUrl(originalRequest?.url)) {
      const apiError = parseApiError(error)
      if (apiError?.errorCode === AUTH_ERROR_CODES.USER_DEACTIVATED) {
        notifySessionExpired(AuthSessionExpiredReason.USER_DEACTIVATED)
      }

      throw error
    }

    if (
      status !== HTTP_STATUS.UNAUTHORIZED ||
      !originalRequest ||
      originalRequest.hasRetriedAuth ||
      isRefreshExcludedUrl(originalRequest.url)
    ) {
      throw error
    }

    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      if (getAccessToken() !== null) {
        notifySessionExpired(AuthSessionExpiredReason.REFRESH_FAILED)
      }

      throw error
    }

    originalRequest.hasRetriedAuth = true

    const currentAccessToken = getAccessToken()
    const requestAuthHeader = originalRequest.headers.get(HTTP_HEADER.AUTHORIZATION)
    if (
      currentAccessToken !== null &&
      typeof requestAuthHeader === 'string' &&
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
