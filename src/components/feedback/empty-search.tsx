import {
  APP_ILLUSTRATIONS,
  EMPTY_SEARCH_COPY,
} from '../../constants/illustration.constant.ts'
import { useThemedSvgSrc } from '../../hooks/theme/use-themed-svg-src.ts'
import { cn } from '../../lib/cn.ts'

interface EmptySearchProps {
  title?: string
  description?: string
  className?: string
}

function EmptySearch({
  title = EMPTY_SEARCH_COPY.TITLE,
  description,
  className,
}: EmptySearchProps) {
  const themedIllustrationSrc = useThemedSvgSrc(APP_ILLUSTRATIONS.EMPTY_SEARCH.src)

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-4 py-8 text-center',
        className,
      )}
    >
      <img
        src={themedIllustrationSrc}
        alt={APP_ILLUSTRATIONS.EMPTY_SEARCH.alt}
        className="mb-3 h-auto w-full max-w-52 select-none object-contain"
      />
      <p className="m-0 text-sm font-semibold text-heading">{title}</p>
      {description ? (
        <p className="mt-1 mb-0 max-w-xs text-xs leading-5 text-foreground-muted">
          {description}
        </p>
      ) : null}
    </div>
  )
}

export default EmptySearch
