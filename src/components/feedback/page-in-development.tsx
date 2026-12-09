import {
  APP_ILLUSTRATIONS,
  PAGE_IN_DEVELOPMENT_COPY,
} from '../../constants/illustration.constant.ts'
import { useThemedSvgSrc } from '../../hooks/theme/use-themed-svg-src.ts'
import { cn } from '../../lib/cn.ts'

interface PageInDevelopmentProps {
  title?: string
  description?: string
  className?: string
}

function PageInDevelopment({
  title = PAGE_IN_DEVELOPMENT_COPY.TITLE,
  description = PAGE_IN_DEVELOPMENT_COPY.DESCRIPTION,
  className,
}: PageInDevelopmentProps) {
  const themedSrc = useThemedSvgSrc(APP_ILLUSTRATIONS.APP_DEVELOPMENT.src)

  return (
    <section
      className={cn(
        'flex min-h-[60vh] flex-col items-center justify-center px-4 py-6 text-center',
        className,
      )}
    >
      <img
        src={themedSrc}
        alt={APP_ILLUSTRATIONS.APP_DEVELOPMENT.alt}
        className="h-auto max-h-[56vh] w-full max-w-80 select-none object-contain sm:max-w-96 md:max-w-md lg:max-w-lg xl:max-w-xl"
      />
      <h2 className="mt-4 text-lg font-semibold leading-7 text-heading">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-5 text-foreground-muted">{description}</p>
    </section>
  )
}

export default PageInDevelopment
