import { cn } from '../../lib/cn.ts'

interface LanguageFlagIconProps {
  src: string
  className?: string
}

function LanguageFlagIcon({ src, className }: LanguageFlagIconProps) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={cn(
        'aspect-4/3 w-5 shrink-0 rounded-xs border border-subtle object-cover select-none',
        className,
      )}
    />
  )
}

export default LanguageFlagIcon
