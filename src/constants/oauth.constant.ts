import { OAuthProvider } from '../types/auth.type.ts'
import { AUTH_ERROR_CODES } from './auth-validation.constant.ts'

export const OAUTH_PROVIDER_LABELS: Readonly<Record<OAuthProvider, string>> = {
  [OAuthProvider.GOOGLE]: 'Google',
  [OAuthProvider.GITHUB]: 'GitHub',
}

export const OAUTH_START_QUERY_PARAMS = {
  REDIRECT_URI: 'redirect_uri',
} as const

export const OAUTH_CALLBACK_QUERY_PARAMS = {
  CODE: 'code',
  INTENT: 'intent',
  PROVIDER: 'provider',
  STATUS: 'status',
  ERROR_CODE: 'errorCode',
} as const

export const OAUTH_CALLBACK_STATUS = {
  LINKED: 'linked',
  ERROR: 'error',
} as const

export type OAuthCallbackStatus =
  (typeof OAUTH_CALLBACK_STATUS)[keyof typeof OAUTH_CALLBACK_STATUS]

// Whitelist mã lỗi callback hợp lệ dùng để ánh xạ an toàn sang i18n
export const OAUTH_CALLBACK_ERROR_CODES = [
  AUTH_ERROR_CODES.OAUTH_ACCESS_DENIED,
  AUTH_ERROR_CODES.OAUTH_INVALID_STATE,
  AUTH_ERROR_CODES.OAUTH_EMAIL_NOT_VERIFIED,
  AUTH_ERROR_CODES.OAUTH_EMAIL_ALREADY_REGISTERED,
  AUTH_ERROR_CODES.OAUTH_ACCOUNT_ALREADY_LINKED,
  AUTH_ERROR_CODES.OAUTH_PROVIDER_ALREADY_LINKED,
  AUTH_ERROR_CODES.OAUTH_PROVIDER_NOT_CONFIGURED,
  AUTH_ERROR_CODES.OAUTH_UNSUPPORTED_PROVIDER,
  AUTH_ERROR_CODES.OAUTH_PROVIDER_ERROR,
  AUTH_ERROR_CODES.INVALID_OAUTH_EXCHANGE_CODE,
  AUTH_ERROR_CODES.USER_DEACTIVATED,
  AUTH_ERROR_CODES.USER_ALREADY_EXISTS,
  AUTH_ERROR_CODES.TOO_MANY_REQUESTS,
] as const

export type OAuthCallbackErrorCode = (typeof OAUTH_CALLBACK_ERROR_CODES)[number]

export const OAUTH_PROVIDERS_STALE_TIME_MS = 10 * 60 * 1000
export const OAUTH_ACCOUNTS_STALE_TIME_MS = 5 * 60 * 1000
export const OAUTH_EXCHANGE_DEDUPE_TTL_MS = 60 * 1000
