import { useTranslation } from 'react-i18next'
import { APP_ILLUSTRATIONS } from '../../constants/illustration.constant.ts'
import { useThemedSvgSrc } from '../../hooks/theme/use-themed-svg-src.ts'
import { cn } from '../../lib/cn.ts'

interface PageInDevelopmentProps {
  title?: string
  description?: string
  className?: string
}

function PageInDevelopment({ title, description, className }: PageInDevelopmentProps) {
  const { t: translate } = useTranslation()
  const themedSrc = useThemedSvgSrc(APP_ILLUSTRATIONS.APP_DEVELOPMENT.src)
  const resolvedTitle = title ?? translate('feedback.pageInDevelopmentTitle')
  const resolvedDescription = description ?? translate('feedback.pageInDevelopmentDescription')

  return (
    <section
      className={cn(
        'flex min-h-[60vh] flex-col items-center justify-center px-4 py-6 text-center',
        className,
      )}
    >
      <img
        src={themedSrc}
        alt={translate(APP_ILLUSTRATIONS.APP_DEVELOPMENT.altKey)}
        className="h-auto max-h-[56vh] w-full max-w-80 select-none object-contain sm:max-w-96 md:max-w-md lg:max-w-lg xl:max-w-xl"
      />
      <h2 className="mt-4 text-lg font-semibold leading-7 text-heading">{resolvedTitle}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-5 text-foreground-muted">
        {resolvedDescription}
      </p>
    </section>
  )
}

export default PageInDevelopment
