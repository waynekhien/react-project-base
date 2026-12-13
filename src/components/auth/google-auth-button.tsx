import { useTranslation } from 'react-i18next'
import { AUTH_SOCIAL_ICONS } from '../../constants/auth.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { useGoogleAuth } from '../../hooks/auth/use-google-auth.ts'
import SocialAuthButton from './social-auth-button.tsx'

interface GoogleAuthButtonProps {
  label?: string
  loading?: boolean
  disabled?: boolean
  onClick?: () => void
  className?: string
}

function GoogleAuthButton({
  label,
  loading,
  disabled = false,
  onClick,
  className,
}: GoogleAuthButtonProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const { isRedirecting, handleGoogleAuthClick } = useGoogleAuth()
  const isLoading = loading ?? isRedirecting

  return (
    <SocialAuthButton
      iconSrc={AUTH_SOCIAL_ICONS.GOOGLE}
      label={label ?? translate('social.googleLogin')}
      loading={isLoading}
      disabled={disabled || isLoading}
      onClick={onClick ?? handleGoogleAuthClick}
      className={className}
    />
  )
}

export default GoogleAuthButton
