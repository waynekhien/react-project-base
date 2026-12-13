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
import type { AccessTokenResponseData } from '../types/auth.type.ts'
import { getApiErrorMessage, parseApiError } from './api-error.ts'
import { AuthSyncEventType, broadcastAuthSync } from './auth-sync.ts'
import {
  clearAccessToken,
  getAccessToken,
  hasAccessToken,
  setAccessToken,
} from './auth-token.ts'
import { getCurrentLocale } from './i18n.ts'

declare module 'axios' {
  export interface InternalAxiosRequestConfig {
    hasRetriedAuth?: boolean
  }
}

const REFRESH_LOCK_NAME = 'react-project-base:auth-refresh'
const FALLBACK_BASE_ORIGIN = 'http://localhost'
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

interface SingleFlightRefreshOptions {
  failedAccessToken: string | null
  notifyOnReject: boolean
}

let activeRefreshPromise: Promise<string> | null = null
let authSessionExpiredListener: AuthSessionExpiredListener | null = null
let authSessionEpoch = 0

export function registerAuthSessionExpiredListener(
  listener: AuthSessionExpiredListener | null,
): void {
  authSessionExpiredListener = listener
}

// Lấy số phiên hiện tại để phát hiện phiên đã đổi trong lúc request bootstrap đang bay
export function getAuthSessionEpoch(): number {
  return authSessionEpoch
}

// Đánh dấu phiên đã thay đổi chủ động (login, logout, cross-tab sync) để vô hiệu hóa các refresh cũ đang bay
export function bumpAuthSessionEpoch(): void {
  authSessionEpoch += 1
}

function notifySessionExpired(
  reason: AuthSessionExpiredReason,
  serverMessage: string | null,
): void {
  const hadActiveSession = hasAccessToken()
  authSessionEpoch += 1
  clearAccessToken()

  if (hadActiveSession) {
    broadcastAuthSync({ type: AuthSyncEventType.SESSION_CLEARED })
    authSessionExpiredListener?.(reason, serverMessage)
  }
}

function setAcceptLanguageHeader(config: InternalAxiosRequestConfig): void {
  config.headers.set(HTTP_HEADER.ACCEPT_LANGUAGE, getCurrentLocale())
}

function setAuthorizationHeader(config: InternalAxiosRequestConfig, accessToken: string): void {
  config.headers.set(HTTP_HEADER.AUTHORIZATION, `${HTTP_AUTH_SCHEME.BEARER} ${accessToken}`)
}

function resolveCurrentOrigin(): string {
  return typeof window !== 'undefined' ? window.location.origin : FALLBACK_BASE_ORIGIN
}

function normalizeEndpointPath(url: string): string {
  const baseWithSlash = `${ENV.API_BASE_URL}/`
  const baseUrl = new URL(baseWithSlash, resolveCurrentOrigin())
  const resolvedUrl = new URL(url, baseUrl)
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

export function isAuthRejectionError(error: unknown): boolean {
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
  withCredentials: true,
  headers: {
    [HTTP_HEADER.CONTENT_TYPE]: HTTP_CLIENT_CONFIG.JSON_CONTENT_TYPE,
    [HTTP_HEADER.REQUESTED_WITH]: HTTP_CLIENT_CONFIG.CSRF_HEADER_VALUE,
  },
}

const refreshHttpClient = axios.create(sharedAxiosConfig)

refreshHttpClient.interceptors.request.use((config) => {
  setAcceptLanguageHeader(config)
  return config
})

function requestSingleFlightRefresh(options: SingleFlightRefreshOptions): Promise<string> {
  if (activeRefreshPromise !== null) {
    return activeRefreshPromise
  }

  const requestEpoch = authSessionEpoch
  const currentRefreshPromise = runWithCrossTabRefreshLock(async () => {
    if (authSessionEpoch !== requestEpoch) {
      throw new Error('Authentication session changed during token refresh')
    }

    const latestAccessToken = getAccessToken()

    // Tab khác hoặc request song song đã làm mới access token thành công trong lúc chờ lock
    if (latestAccessToken !== null && latestAccessToken !== options.failedAccessToken) {
      return latestAccessToken
    }

    try {
      const response = await refreshHttpClient.post<ApiSuccessResponse<AccessTokenResponseData>>(
        API_ENDPOINTS.AUTH.REFRESH,
      )
      const nextAccessToken = response.data.data.accessToken

      if (authSessionEpoch !== requestEpoch) {
        throw new Error('Authentication session changed before persisting refreshed access token')
      }

      setAccessToken(nextAccessToken)
      broadcastAuthSync({
        type: AuthSyncEventType.TOKEN_REFRESHED,
        accessToken: nextAccessToken,
      })

      return nextAccessToken
    } catch (refreshError: unknown) {
      if (authSessionEpoch === requestEpoch && isAuthRejectionError(refreshError)) {
        if (options.notifyOnReject) {
          const apiError = parseApiError(refreshError)
          const reason =
            apiError?.errorCode === AUTH_ERROR_CODES.USER_DEACTIVATED
              ? AuthSessionExpiredReason.USER_DEACTIVATED
              : AuthSessionExpiredReason.REFRESH_FAILED

          notifySessionExpired(reason, getApiErrorMessage(refreshError))
        } else {
          clearAccessToken()
        }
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

// Khôi phục access token qua HttpOnly refresh cookie khi ứng dụng khởi động (F5 / mở tab mới)
export function refreshAccessTokenForBootstrap(): Promise<string> {
  const existingAccessToken = getAccessToken()
  if (existingAccessToken !== null) {
    return Promise.resolve(existingAccessToken)
  }

  return requestSingleFlightRefresh({
    failedAccessToken: null,
    notifyOnReject: false,
  })
}

export const httpClient = axios.create(sharedAxiosConfig)

httpClient.interceptors.request.use((config) => {
  setAcceptLanguageHeader(config)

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

    const currentAccessToken = getAccessToken()
    if (currentAccessToken === null) {
      throw error
    }

    originalRequest.hasRetriedAuth = true

    const requestAuthHeader = originalRequest.headers.get(HTTP_HEADER.AUTHORIZATION)
    if (requestAuthHeader !== `${HTTP_AUTH_SCHEME.BEARER} ${currentAccessToken}`) {
      setAuthorizationHeader(originalRequest, currentAccessToken)
      return httpClient(originalRequest)
    }

    const nextAccessToken = await requestSingleFlightRefresh({
      failedAccessToken: currentAccessToken,
      notifyOnReject: true,
    })
    setAuthorizationHeader(originalRequest, nextAccessToken)

    return httpClient(originalRequest)
  },
)
