import { AUTH_SOCIAL_COPY, AUTH_SOCIAL_ICONS } from '../../constants/auth.constant.ts'
import { useGithubAuth } from '../../hooks/auth/use-github-auth.ts'
import SocialAuthButton from './social-auth-button.tsx'

interface GithubAuthButtonProps {
  label?: string
  disabled?: boolean
  onClick?: () => void
  className?: string
}

function GithubAuthButton({
  label = AUTH_SOCIAL_COPY.GITHUB_LOGIN_BUTTON,
  disabled = false,
  onClick,
  className,
}: GithubAuthButtonProps) {
  const { handleGithubAuthClick } = useGithubAuth()

  return (
    <SocialAuthButton
      iconSrc={AUTH_SOCIAL_ICONS.GITHUB}
      isMonochromeIcon
      label={label}
      disabled={disabled}
      onClick={onClick ?? handleGithubAuthClick}
      className={className}
    />
  )
}

export default GithubAuthButton
