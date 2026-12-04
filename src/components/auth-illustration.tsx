import { useThemedSvgSrc } from '../hooks/use-themed-svg-src.ts'
import { cn } from '../lib/cn.ts'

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
      className={cn('h-auto w-full max-w-lg select-none object-contain', className)}
    />
  )
}

export default AuthIllustration
