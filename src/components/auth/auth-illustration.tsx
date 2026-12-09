import { useThemedSvgSrc } from '../../hooks/theme/use-themed-svg-src.ts'
import { cn } from '../../lib/cn.ts'

interface AuthIllustrationProps {
  src: string
  alt: string
  className?: string
}

function AuthIllustration({ src, alt, className }: AuthIllustrationProps) {
  const themedSrc = useThemedSvgSrc(src)

  return (
    <img
      src={themedSrc}
      alt={alt}
      className={cn(
        'h-auto max-h-[78vh] w-[min(78%,78vh)] select-none object-contain',
        className,
      )}
    />
  )
}

export default AuthIllustration
