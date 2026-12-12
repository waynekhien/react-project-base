import { LogoutOutlined, ReloadOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import {
  getApiErrorMessage,
  parseApiError,
  resolveErrorStateCode,
  resolveErrorStateCodeFromStatus,
} from '../../lib/api-error.ts'
import ErrorState from '../feedback/error-state.tsx'

interface SessionVerifyErrorProps {
  error: Error | null
  fallbackStatusCode?: number | null
  fallbackMessage?: string | null
  isRetrying: boolean
  isLoggingOut: boolean
  onRetry: () => void
  onLogout: () => void
}

function SessionVerifyError({
  error,
  fallbackStatusCode = null,
  fallbackMessage = null,
  isRetrying,
  isLoggingOut,
  onRetry,
  onLogout,
}: SessionVerifyErrorProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const errorCode =
    error !== null
      ? resolveErrorStateCode(error)
      : resolveErrorStateCodeFromStatus(fallbackStatusCode)
  const structuredServerMessage =
    error !== null
      ? parseApiError(error) !== null
        ? getApiErrorMessage(error)
        : null
      : fallbackStatusCode !== null
        ? fallbackMessage
        : null
  const subtitle = structuredServerMessage ?? translate('session.verifyFailedSubtitle')

  return (
    <ErrorState
      code={errorCode}
      title={translate('session.verifyFailedTitle')}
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
            {translate('session.retryButton')}
          </Button>
          <Button
            htmlType="button"
            size="large"
            icon={<LogoutOutlined />}
            loading={isLoggingOut}
            disabled={isRetrying}
            onClick={onLogout}
          >
            {translate('session.logoutButton')}
          </Button>
        </>
      }
    />
  )
}

export default SessionVerifyError
