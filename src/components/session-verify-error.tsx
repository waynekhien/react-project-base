import { LogoutOutlined, ReloadOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { AUTH_SESSION_COPY } from '../constants/auth.constant.ts'
import { APP_ILLUSTRATIONS } from '../constants/illustration.constant.ts'
import { useThemedSvgSrc } from '../hooks/theme/use-themed-svg-src.ts'
import { getApiErrorMessage, parseApiError } from '../lib/api-error.ts'

interface SessionVerifyErrorProps {
  error: Error | null
  isRetrying: boolean
  isLoggingOut: boolean
  onRetry: () => void
  onLogout: () => void
}

function SessionVerifyError({
  error,
  isRetrying,
  isLoggingOut,
  onRetry,
  onLogout,
}: SessionVerifyErrorProps) {
  const themedSrc = useThemedSvgSrc(APP_ILLUSTRATIONS.ERROR_STATE.src)
  const structuredApiError = parseApiError(error)
  const resolvedErrorMessage = getApiErrorMessage(error)
  const subtitle =
    structuredApiError !== null && resolvedErrorMessage !== null
      ? resolvedErrorMessage
      : AUTH_SESSION_COPY.VERIFY_FAILED_SUBTITLE

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 py-8 text-center">
      <div className="flex w-full max-w-xl flex-col items-center">
        <img
          src={themedSrc}
          alt={APP_ILLUSTRATIONS.ERROR_STATE.alt}
          className="h-auto max-h-[54vh] w-full max-w-80 select-none object-contain sm:max-w-96 md:max-w-md lg:max-w-lg xl:max-w-xl"
        />

        <h1 className="mt-4 mb-0 text-xl font-semibold leading-7 tracking-tight text-heading sm:text-2xl sm:leading-8">
          {AUTH_SESSION_COPY.VERIFY_FAILED_TITLE}
        </h1>

        <p className="mt-2 mb-0 max-w-md text-sm leading-5 text-foreground-muted">{subtitle}</p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="primary"
            htmlType="button"
            size="large"
            icon={<ReloadOutlined />}
            loading={isRetrying}
            disabled={isLoggingOut}
            onClick={onRetry}
          >
            {AUTH_SESSION_COPY.RETRY_BUTTON}
          </Button>
          <Button
            htmlType="button"
            size="large"
            icon={<LogoutOutlined />}
            loading={isLoggingOut}
            disabled={isRetrying}
            onClick={onLogout}
          >
            {AUTH_SESSION_COPY.LOGOUT_BUTTON}
          </Button>
        </div>
      </div>
    </main>
  )
}

export default SessionVerifyError
