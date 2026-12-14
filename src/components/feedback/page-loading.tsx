import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/cn.ts'
import BrandLogo from '../common/brand-logo.tsx'

interface PageLoadingProps {
  fullScreen?: boolean
  className?: string
}

function PageLoading({ fullScreen = true, className }: PageLoadingProps) {
  const { t: translate } = useTranslation()

  return (
    <output
      aria-live="polite"
      aria-busy="true"
      className={cn(
        'flex w-full items-center justify-center p-6',
        fullScreen ? 'min-h-screen bg-canvas' : 'min-h-[calc(100vh-10rem)]',
        className,
      )}
    >
      <span className="relative flex size-36 items-center justify-center">
        <span
          aria-hidden="true"
          className="page-loading-halo pointer-events-none absolute inset-4 rounded-full"
        />
        <span className="relative flex size-16 items-center justify-center">
          <span
            aria-hidden="true"
            className="page-loading-ring pointer-events-none absolute inset-0 rounded-full"
          />
          <span
            aria-hidden="true"
            className="page-loading-ring page-loading-ring-delayed pointer-events-none absolute inset-0 rounded-full"
          />
          <span className="page-loading-core relative z-10 flex size-16 items-center justify-center rounded-full border border-primary/20 bg-surface">
            <BrandLogo className="size-9" />
          </span>
        </span>
      </span>
      <span className="sr-only">{translate('feedback.loading')}</span>
    </output>
  )
}

export default PageLoading
