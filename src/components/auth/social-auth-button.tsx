import { cn } from '../../lib/cn.ts'
import SocialProviderIcon from '../common/social-provider-icon.tsx'

interface SocialAuthButtonProps {
  iconSrc: string
  isMonochromeIcon?: boolean
  label: string
  disabled?: boolean
  onClick: () => void
  className?: string
}

function SocialAuthButton({
  iconSrc,
  isMonochromeIcon = false,
  label,
  disabled = false,
  onClick,
  className,
}: SocialAuthButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'light inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-default bg-surface px-4 text-sm font-semibold text-foreground shadow-xs transition-colors hover:border-strong hover:bg-surface-hover active:bg-surface-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
    >
      <SocialProviderIcon src={iconSrc} isMonochrome={isMonochromeIcon} />
      <span>{label}</span>
    </button>
  )
}

export default SocialAuthButton
