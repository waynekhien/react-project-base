import { AUTH_SOCIAL_COPY, AUTH_SOCIAL_ICONS } from '../../constants/auth.constant.ts'
import { useGoogleAuth } from '../../hooks/auth/use-google-auth.ts'
import SocialAuthButton from './social-auth-button.tsx'

interface GoogleAuthButtonProps {
  label?: string
  disabled?: boolean
  onClick?: () => void
  className?: string
}

function GoogleAuthButton({
  label = AUTH_SOCIAL_COPY.GOOGLE_LOGIN_BUTTON,
  disabled = false,
  onClick,
  className,
}: GoogleAuthButtonProps) {
  const { handleGoogleAuthClick } = useGoogleAuth()

  return (
    <SocialAuthButton
      iconSrc={AUTH_SOCIAL_ICONS.GOOGLE}
      label={label}
      disabled={disabled}
      onClick={onClick ?? handleGoogleAuthClick}
      className={className}
    />
  )
}

export default GoogleAuthButton
