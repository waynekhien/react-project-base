import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ERROR_STATE_PRESETS, ErrorStateCode } from '../../constants/illustration.constant.ts'
import { useThemedSvgSrc } from '../../hooks/theme/use-themed-svg-src.ts'
import { cn } from '../../lib/cn.ts'

interface ErrorStateProps {
  code?: ErrorStateCode
  title?: string
  description?: string
  actions?: ReactNode
  fullScreen?: boolean
  className?: string
}

function ErrorState({
  code = ErrorStateCode.INTERNAL_SERVER_ERROR,
  title,
  description,
  actions,
  fullScreen = true,
  className,
}: ErrorStateProps) {
  const { t: translate } = useTranslation()
  const preset = ERROR_STATE_PRESETS[code]
  const themedSrc = useThemedSvgSrc(preset.illustration.src)
  const resolvedTitle = title ?? translate(preset.titleKey)
  const resolvedDescription = description ?? translate(preset.descriptionKey)

  const content = (
    <div className="flex w-full max-w-xl flex-col items-center">
      <img
        src={themedSrc}
        alt={translate(preset.illustration.altKey)}
        className="h-auto max-h-[54vh] w-full max-w-80 select-none object-contain sm:max-w-96 md:max-w-md lg:max-w-lg xl:max-w-xl"
      />

      <h1 className="mt-4 mb-0 text-xl font-semibold leading-7 tracking-tight text-heading sm:text-2xl sm:leading-8">
        {resolvedTitle}
      </h1>

      <p className="mt-2 mb-0 max-w-md text-sm leading-5 text-foreground-muted">
        {resolvedDescription}
      </p>

      {actions ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{actions}</div>
      ) : null}
    </div>
  )

  if (fullScreen) {
    return (
      <main
        className={cn(
          'flex min-h-screen flex-col items-center justify-center bg-canvas px-6 py-8 text-center',
          className,
        )}
      >
        {content}
      </main>
    )
  }

  return (
    <section
      className={cn(
        'flex min-h-[60vh] flex-col items-center justify-center px-4 py-6 text-center',
        className,
      )}
    >
      {content}
    </section>
  )
}

export default ErrorState
