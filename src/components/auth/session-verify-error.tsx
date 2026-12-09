import { LogoutOutlined, ReloadOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { AUTH_SESSION_COPY } from '../../constants/auth.constant.ts'
import { getApiErrorMessage, parseApiError, resolveErrorStateCode } from '../../lib/api-error.ts'
import ErrorState from '../feedback/error-state.tsx'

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
  const errorCode = resolveErrorStateCode(error)
  const structuredApiError = parseApiError(error)
  const resolvedErrorMessage = getApiErrorMessage(error)
  const subtitle =
    structuredApiError !== null && resolvedErrorMessage !== null
      ? resolvedErrorMessage
      : AUTH_SESSION_COPY.VERIFY_FAILED_SUBTITLE

  return (
    <ErrorState
      code={errorCode}
      title={AUTH_SESSION_COPY.VERIFY_FAILED_TITLE}
      description={subtitle}
      actions={
        <>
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
        </>
      }
    />
  )
}

export default SessionVerifyError
