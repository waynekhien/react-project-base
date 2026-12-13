import { useQuery } from '@tanstack/react-query'
import { Divider } from 'antd'
import { useTranslation } from 'react-i18next'
import GoogleAuthButton from '../../../components/auth/google-auth-button.tsx'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { useOAuthRedirect } from '../../../hooks/auth/use-oauth-redirect.ts'
import { oauthProvidersQueryOptions } from '../../../services/auth/auth.queries.ts'
import { OAuthProvider } from '../../../types/auth.type.ts'

export type AuthSocialSectionMode = 'login' | 'register'

interface AuthSocialSectionProps {
  mode: AuthSocialSectionMode
  disabled?: boolean
}

function AuthSocialSection({ mode, disabled = false }: AuthSocialSectionProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const { data: enabledProviders = [] } = useQuery(oauthProvidersQueryOptions())
  const { redirectingProvider, startRedirect } = useOAuthRedirect()

  const isGoogleEnabled = enabledProviders.includes(OAuthProvider.GOOGLE)

  if (!isGoogleEnabled) {
    return null
  }

  const isActionLocked = disabled || redirectingProvider !== null
  const googleLabel =
    mode === 'register' ? translate('social.googleRegister') : translate('social.googleLogin')

  return (
    <>
      <Divider plain className="my-5">
        <span className="text-xs font-medium text-foreground-muted">
          {translate('social.divider')}
        </span>
      </Divider>

      <div className="flex flex-col gap-3">
        <GoogleAuthButton
          label={googleLabel}
          loading={redirectingProvider === OAuthProvider.GOOGLE}
          disabled={isActionLocked}
          onClick={() => startRedirect(OAuthProvider.GOOGLE)}
        />
      </div>
    </>
  )
}

export default AuthSocialSection
