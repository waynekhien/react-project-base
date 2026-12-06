import { AUTH_SOCIAL_COPY, AUTH_SOCIAL_ICONS } from '../constants/auth.constant.ts'
import { useGoogleAuth } from '../hooks/use-google-auth.ts'
import { cn } from '../lib/cn.ts'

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
    <button
      type="button"
      disabled={disabled}
      onClick={onClick ?? handleGoogleAuthClick}
      className={cn(
        'light inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-default bg-surface px-4 text-sm font-semibold text-foreground shadow-xs transition-colors hover:border-strong hover:bg-surface-hover active:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
    >
      <img
        src={AUTH_SOCIAL_ICONS.GOOGLE}
        alt=""
        aria-hidden="true"
        className="size-5 shrink-0 select-none"
      />
      <span>{label}</span>
    </button>
  )
}

export default GoogleAuthButton
