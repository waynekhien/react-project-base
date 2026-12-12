import { useTranslation } from 'react-i18next'
import { AUTH_SOCIAL_ICONS } from '../../constants/auth.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { useGithubAuth } from '../../hooks/auth/use-github-auth.ts'
import SocialAuthButton from './social-auth-button.tsx'

interface GithubAuthButtonProps {
  label?: string
  disabled?: boolean
  onClick?: () => void
  className?: string
}

function GithubAuthButton({
  label,
  disabled = false,
  onClick,
  className,
}: GithubAuthButtonProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const { handleGithubAuthClick } = useGithubAuth()

  return (
    <SocialAuthButton
      iconSrc={AUTH_SOCIAL_ICONS.GITHUB}
      isMonochromeIcon
      label={label ?? translate('social.githubLogin')}
      disabled={disabled}
      onClick={onClick ?? handleGithubAuthClick}
      className={className}
    />
  )
}

export default GithubAuthButton
