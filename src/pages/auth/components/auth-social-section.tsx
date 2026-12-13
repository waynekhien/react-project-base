import { useQuery } from '@tanstack/react-query'
import { Divider } from 'antd'
import { useTranslation } from 'react-i18next'
import GithubAuthButton from '../../../components/auth/github-auth-button.tsx'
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
  const isGithubEnabled = enabledProviders.includes(OAuthProvider.GITHUB)

  if (!isGoogleEnabled && !isGithubEnabled) {
    return null
  }

  const isActionLocked = disabled || redirectingProvider !== null
  const googleLabel =
    mode === 'register' ? translate('social.googleRegister') : translate('social.googleLogin')
  const githubLabel =
    mode === 'register' ? translate('social.githubRegister') : translate('social.githubLogin')

  return (
    <>
      <Divider plain className="my-5">
        <span className="text-xs font-medium text-foreground-muted">
          {translate('social.divider')}
        </span>
      </Divider>

      <div className="flex flex-col gap-3">
        {isGoogleEnabled ? (
          <GoogleAuthButton
            label={googleLabel}
            loading={redirectingProvider === OAuthProvider.GOOGLE}
            disabled={isActionLocked}
            onClick={() => startRedirect(OAuthProvider.GOOGLE)}
          />
        ) : null}

        {isGithubEnabled ? (
          <GithubAuthButton
            label={githubLabel}
            loading={redirectingProvider === OAuthProvider.GITHUB}
            disabled={isActionLocked}
            onClick={() => startRedirect(OAuthProvider.GITHUB)}
          />
        ) : null}
      </div>
    </>
  )
}

export default AuthSocialSection
