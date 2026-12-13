import { ArrowLeftOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import ErrorState from '../../../components/feedback/error-state.tsx'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import type { ErrorStateCode } from '../../../constants/illustration.constant.ts'
import {
  OAUTH_CALLBACK_ERROR_STATE_CODES,
  type OAuthCallbackErrorKey,
} from '../../../constants/oauth.constant.ts'
import { ROUTES } from '../../../constants/routes.constant.ts'
import { OAuthIntent } from '../../../types/auth.type.ts'

interface OAuthCallbackErrorProps {
  errorKey: OAuthCallbackErrorKey
  intent: OAuthIntent
  errorCode?: ErrorStateCode
}

function OAuthCallbackError({ errorKey, intent, errorCode }: OAuthCallbackErrorProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const navigate = useNavigate()

  const isLinkIntent = intent === OAuthIntent.LINK
  const backTo = isLinkIntent ? ROUTES.ACCOUNT : ROUTES.LOGIN
  const backLabel = translate(isLinkIntent ? 'oauth.backToAccount' : 'oauth.backToLogin')
  const resolvedErrorCode = errorCode ?? OAUTH_CALLBACK_ERROR_STATE_CODES[errorKey]

  const handleBackClick = () => {
    navigate(backTo, { replace: true })
  }

  return (
    <ErrorState
      code={resolvedErrorCode}
      title={translate('oauth.errorTitle')}
      description={translate(`oauth.errors.${errorKey}`)}
      actions={
        <Button
          type="primary"
          htmlType="button"
          size="large"
          icon={<ArrowLeftOutlined />}
          onClick={handleBackClick}
        >
          {backLabel}
        </Button>
      }
    />
  )
}

export default OAuthCallbackError
