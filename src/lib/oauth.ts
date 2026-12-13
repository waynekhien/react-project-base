import { getOAuthStartEndpoint } from '../constants/api.constant.ts'
import { ENV } from '../constants/env.constant.ts'
import {
  OAUTH_CALLBACK_ERROR_CODES,
  OAUTH_EXCHANGE_DEDUPE_TTL_MS,
  OAUTH_START_QUERY_PARAMS,
  type OAuthCallbackErrorCode,
} from '../constants/oauth.constant.ts'
import { ROUTES } from '../constants/routes.constant.ts'
import { exchangeOAuthCode } from '../services/auth/auth.service.ts'
import type { ApiSuccessResponse } from '../types/api.type.ts'
import { OAuthIntent, OAuthProvider, type LoginResponseData } from '../types/auth.type.ts'

const OAUTH_PROVIDER_VALUES: readonly OAuthProvider[] = Object.values(OAuthProvider)
const OAUTH_INTENT_VALUES: readonly OAuthIntent[] = Object.values(OAuthIntent)

const exchangeCodePromises = new Map<string, Promise<ApiSuccessResponse<LoginResponseData>>>()

export function isOAuthProvider(value: unknown): value is OAuthProvider {
  return typeof value === 'string' && OAUTH_PROVIDER_VALUES.some((provider) => provider === value)
}

export function isOAuthIntent(value: unknown): value is OAuthIntent {
  return typeof value === 'string' && OAUTH_INTENT_VALUES.some((intent) => intent === value)
}

export function isOAuthCallbackErrorCode(value: unknown): value is OAuthCallbackErrorCode {
  return typeof value === 'string' && OAUTH_CALLBACK_ERROR_CODES.some((code) => code === value)
}

export function buildOAuthStartUrl(provider: OAuthProvider): string {
  const baseUrl = `${ENV.API_BASE_URL}${getOAuthStartEndpoint(provider)}`

  if (typeof window === 'undefined') {
    return baseUrl
  }

  const callbackUrl = `${window.location.origin}${ROUTES.OAUTH_CALLBACK}`
  const searchParams = new URLSearchParams({
    [OAUTH_START_QUERY_PARAMS.REDIRECT_URI]: callbackUrl,
  })

  return `${baseUrl}?${searchParams.toString()}`
}

export function startOAuthLogin(provider: OAuthProvider): void {
  window.location.assign(buildOAuthStartUrl(provider))
}

// Gom các lời gọi đổi cùng một one-time code thành 1 request duy nhất để an toàn dưới React StrictMode
export function exchangeOAuthCodeSingleFlight(
  code: string,
): Promise<ApiSuccessResponse<LoginResponseData>> {
  const existingPromise = exchangeCodePromises.get(code)
  if (existingPromise !== undefined) {
    return existingPromise
  }

  const exchangePromise = exchangeOAuthCode({ code })
  exchangeCodePromises.set(code, exchangePromise)

  const scheduleCleanup = () => {
    setTimeout(() => {
      if (exchangeCodePromises.get(code) === exchangePromise) {
        exchangeCodePromises.delete(code)
      }
    }, OAUTH_EXCHANGE_DEDUPE_TTL_MS)
  }

  exchangePromise.then(scheduleCleanup, scheduleCleanup)

  return exchangePromise
}
