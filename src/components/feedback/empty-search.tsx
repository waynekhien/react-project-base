import { useTranslation } from 'react-i18next'
import { APP_ILLUSTRATIONS } from '../../constants/illustration.constant.ts'
import { useThemedSvgSrc } from '../../hooks/theme/use-themed-svg-src.ts'
import { cn } from '../../lib/cn.ts'

interface EmptySearchProps {
  title?: string
  description?: string
  className?: string
}

function EmptySearch({ title, description, className }: EmptySearchProps) {
  const { t: translate } = useTranslation()
  const themedIllustrationSrc = useThemedSvgSrc(APP_ILLUSTRATIONS.EMPTY_SEARCH.src)
  const resolvedTitle = title ?? translate('feedback.emptySearchTitle')

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-4 py-8 text-center',
        className,
      )}
    >
      <img
        src={themedIllustrationSrc}
        alt={translate(APP_ILLUSTRATIONS.EMPTY_SEARCH.altKey)}
        className="mb-3 h-auto w-full max-w-52 select-none object-contain"
      />
      <p className="m-0 text-sm font-semibold text-heading">{resolvedTitle}</p>
      {description ? (
        <p className="mt-1 mb-0 max-w-xs text-xs leading-5 text-foreground-muted">
          {description}
        </p>
      ) : null}
    </div>
  )
}

export default EmptySearch
