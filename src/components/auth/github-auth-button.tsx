import { useTranslation } from 'react-i18next'
import { AUTH_SOCIAL_ICONS } from '../../constants/auth.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { useGithubAuth } from '../../hooks/auth/use-github-auth.ts'
import SocialAuthButton from './social-auth-button.tsx'

interface GithubAuthButtonProps {
  label?: string
  loading?: boolean
  disabled?: boolean
  onClick?: () => void
  className?: string
}

function GithubAuthButton({
  label,
  loading,
  disabled = false,
  onClick,
  className,
}: GithubAuthButtonProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const { isRedirecting, handleGithubAuthClick } = useGithubAuth()
  const isLoading = loading ?? isRedirecting

  return (
    <SocialAuthButton
      iconSrc={AUTH_SOCIAL_ICONS.GITHUB}
      isMonochromeIcon
      label={label ?? translate('social.githubLogin')}
      loading={isLoading}
      disabled={disabled || isLoading}
      onClick={onClick ?? handleGithubAuthClick}
      className={className}
    />
  )
}

export default GithubAuthButton
