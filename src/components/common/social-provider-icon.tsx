import { cn } from '../../lib/cn.ts'

interface SocialProviderIconProps {
  src: string
  isMonochrome?: boolean
  className?: string
}

function SocialProviderIcon({ src, isMonochrome = false, className }: SocialProviderIconProps) {
  if (isMonochrome) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'size-5 shrink-0 bg-heading select-none mask-contain mask-center mask-no-repeat',
          className,
        )}
        style={{
          maskImage: `url("${src}")`,
          WebkitMaskImage: `url("${src}")`,
        }}
      />
    )
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={cn('size-5 shrink-0 select-none', className)}
    />
  )
}

export default SocialProviderIcon
