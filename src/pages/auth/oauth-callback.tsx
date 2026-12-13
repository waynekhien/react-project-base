import { useQueryClient } from '@tanstack/react-query'
import { App, Spin } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import PageLoading from '../../components/feedback/page-loading.tsx'
import { AUTH_ERROR_CODES } from '../../constants/auth-validation.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import type { ErrorStateCode } from '../../constants/illustration.constant.ts'
import {
  OAUTH_CALLBACK_ERROR_STATE_CODES,
  OAUTH_CALLBACK_QUERY_PARAMS,
  OAUTH_CALLBACK_STATUS,
  OAUTH_PROVIDER_LABELS,
  type OAuthCallbackErrorKey,
} from '../../constants/oauth.constant.ts'
import { ROUTES, ROUTE_TITLE_KEYS } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/common/use-document-title.ts'
import { parseApiError, resolveErrorStateCode } from '../../lib/api-error.ts'
import {
  exchangeOAuthCodeSingleFlight,
  isOAuthCallbackErrorCode,
  isOAuthIntent,
  isOAuthProvider,
} from '../../lib/oauth.ts'
import { toNonEmptyText } from '../../lib/string.ts'
import { authKeys } from '../../services/auth/auth.keys.ts'
import { persistAuthenticatedSession } from '../../services/auth/auth.mutations.ts'
import { useAppDispatch } from '../../store/hooks.ts'
import { OAuthIntent, type OAuthProvider } from '../../types/auth.type.ts'
import OAuthCallbackError from './components/oauth-callback-error.tsx'

interface OAuthExchangeFailure {
  errorKey: OAuthCallbackErrorKey
  errorCode: ErrorStateCode
}

type ParsedOAuthCallback =
  | {
      kind: 'error'
      intent: OAuthIntent
      errorKey: OAuthCallbackErrorKey
      isSoftRedirect: boolean
    }
  | {
      kind: 'link_success'
      provider: OAuthProvider | null
    }
  | {
      kind: 'login'
      code: string
      provider: OAuthProvider | null
    }
  | {
      kind: 'invalid'
    }

const SOFT_REDIRECT_ERROR_CODES: ReadonlySet<OAuthCallbackErrorKey> = new Set([
  AUTH_ERROR_CODES.OAUTH_ACCESS_DENIED,
  AUTH_ERROR_CODES.OAUTH_PROVIDER_ALREADY_LINKED,
])

function resolveOAuthErrorKey(rawErrorCode: string | null): OAuthCallbackErrorKey {
  if (isOAuthCallbackErrorCode(rawErrorCode)) {
    return rawErrorCode
  }

  return 'default'
}

function parseOAuthCallbackParams(searchParams: URLSearchParams): ParsedOAuthCallback {
  const rawStatus = toNonEmptyText(searchParams.get(OAUTH_CALLBACK_QUERY_PARAMS.STATUS))
  const rawIntent = toNonEmptyText(searchParams.get(OAUTH_CALLBACK_QUERY_PARAMS.INTENT))
  const rawProvider = toNonEmptyText(searchParams.get(OAUTH_CALLBACK_QUERY_PARAMS.PROVIDER))
  const rawCode = toNonEmptyText(searchParams.get(OAUTH_CALLBACK_QUERY_PARAMS.CODE))
  const rawErrorCode = toNonEmptyText(searchParams.get(OAUTH_CALLBACK_QUERY_PARAMS.ERROR_CODE))

  const intent: OAuthIntent = isOAuthIntent(rawIntent) ? rawIntent : OAuthIntent.LOGIN
  const provider: OAuthProvider | null = isOAuthProvider(rawProvider) ? rawProvider : null

  if (rawStatus === OAUTH_CALLBACK_STATUS.ERROR) {
    const errorKey = resolveOAuthErrorKey(rawErrorCode)

    return {
      kind: 'error',
      intent,
      errorKey,
      isSoftRedirect: SOFT_REDIRECT_ERROR_CODES.has(errorKey),
    }
  }

  if (intent === OAuthIntent.LINK && rawStatus === OAUTH_CALLBACK_STATUS.LINKED) {
    return {
      kind: 'link_success',
      provider,
    }
  }

  if (intent === OAuthIntent.LOGIN && rawCode !== null) {
    return {
      kind: 'login',
      code: rawCode,
      provider,
    }
  }

  return { kind: 'invalid' }
}

function stripCallbackQueryFromHistory(): void {
  if (window.location.search.length > 0) {
    window.history.replaceState(null, '', window.location.pathname)
  }
}

function OAuthCallbackPage() {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const { t: translateAccount } = useTranslation(I18N_NAMESPACES.ACCOUNT)
  const { message } = App.useApp()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()
  const [searchParams] = useSearchParams()

  useDocumentTitle(translateCommon(ROUTE_TITLE_KEYS.OAUTH_CALLBACK))

  // Chụp tham số callback một lần để giữ nguyên trạng thái sau khi xóa query khỏi URL bar
  const [callbackState] = useState<ParsedOAuthCallback>(() =>
    parseOAuthCallbackParams(searchParams),
  )
  const [exchangeFailure, setExchangeFailure] = useState<OAuthExchangeFailure | null>(null)
  const hasHandledNavigationRef = useRef(false)

  useEffect(() => {
    stripCallbackQueryFromHistory()

    if (callbackState.kind === 'error') {
      if (!callbackState.isSoftRedirect || hasHandledNavigationRef.current) {
        return
      }

      hasHandledNavigationRef.current = true

      if (callbackState.errorKey === AUTH_ERROR_CODES.OAUTH_PROVIDER_ALREADY_LINKED) {
        void queryClient.invalidateQueries({ queryKey: authKeys.oauthAccounts() })
      }

      const targetRoute = callbackState.intent === OAuthIntent.LINK ? ROUTES.ACCOUNT : ROUTES.LOGIN
      message.info(translate(`oauth.errors.${callbackState.errorKey}`))
      navigate(targetRoute, { replace: true })
      return
    }

    if (callbackState.kind === 'invalid') {
      if (hasHandledNavigationRef.current) {
        return
      }

      hasHandledNavigationRef.current = true
      navigate(ROUTES.LOGIN, { replace: true })
      return
    }

    if (callbackState.kind === 'link_success') {
      let isActive = true

      void Promise.all([
        queryClient.invalidateQueries({ queryKey: authKeys.oauthAccounts() }),
        queryClient.invalidateQueries({ queryKey: authKeys.me() }),
      ]).finally(() => {
        if (!isActive || hasHandledNavigationRef.current) {
          return
        }

        hasHandledNavigationRef.current = true

        const providerLabel =
          callbackState.provider !== null
            ? OAUTH_PROVIDER_LABELS[callbackState.provider]
            : translateAccount('connected.title')

        message.success(translateAccount('connected.linkSuccess', { provider: providerLabel }))
        navigate(ROUTES.ACCOUNT, { replace: true })
      })

      return () => {
        isActive = false
      }
    }

    let isActive = true

    void exchangeOAuthCodeSingleFlight(callbackState.code).then(
      (response) => {
        if (!isActive || hasHandledNavigationRef.current) {
          return
        }

        hasHandledNavigationRef.current = true
        persistAuthenticatedSession(queryClient, dispatch, response.data)
        message.success(response.message)
        navigate(ROUTES.HOME, { replace: true })
      },
      (error: unknown) => {
        if (!isActive) {
          return
        }

        const apiError = parseApiError(error)
        const errorKey = resolveOAuthErrorKey(apiError?.errorCode ?? null)
        const fallbackErrorCode = OAUTH_CALLBACK_ERROR_STATE_CODES[errorKey]

        setExchangeFailure({
          errorKey,
          errorCode: resolveErrorStateCode(error, fallbackErrorCode),
        })
      },
    )

    return () => {
      isActive = false
    }
  }, [callbackState, dispatch, message, navigate, queryClient, translate, translateAccount])

  if (callbackState.kind === 'error' && !callbackState.isSoftRedirect) {
    return (
      <OAuthCallbackError
        errorKey={callbackState.errorKey}
        intent={callbackState.intent}
      />
    )
  }

  if (callbackState.kind === 'login' && exchangeFailure !== null) {
    return (
      <OAuthCallbackError
        errorKey={exchangeFailure.errorKey}
        intent={OAuthIntent.LOGIN}
        errorCode={exchangeFailure.errorCode}
      />
    )
  }

  if (callbackState.kind === 'login') {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 py-8 text-center">
        <div className="flex w-full max-w-xl flex-col items-center">
          <Spin size="large" />

          <h1 className="mt-6 mb-0 text-xl font-semibold leading-7 tracking-tight text-heading sm:text-2xl sm:leading-8">
            {translate('oauth.processingTitle')}
          </h1>
          <p className="mt-2 mb-0 max-w-md text-sm leading-5 text-foreground-muted">
            {translate('oauth.processingSubtitle')}
          </p>
        </div>
      </main>
    )
  }

  return <PageLoading />
}

export default OAuthCallbackPage
