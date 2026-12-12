import { CheckOutlined, DesktopOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { LAYOUT_MODE_OPTIONS } from '../../../constants/layout-settings.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { layoutModeChanged } from '../../../store/slices/layout-settings.slice.ts'
import { LayoutMode } from '../../../types/layout-settings.type.ts'

function LayoutModeSelector() {
  const { t: translate } = useTranslation(I18N_NAMESPACES.SETTINGS)
  const dispatch = useAppDispatch()
  const layoutMode = useAppSelector((state) => state.layoutSettings.layoutMode)

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="m-0 text-base font-semibold leading-6 text-heading">
            {translate('layoutMode.title')}
          </h2>
          <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
            {translate('layoutMode.subtitle')}
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-default bg-surface-subtle px-2 py-1 text-[11px] font-medium leading-none text-foreground-muted">
          <DesktopOutlined />
          {translate('layoutMode.desktopOnlyBadge')}
        </span>
      </div>

      <div className="mt-4 grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
        {LAYOUT_MODE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={layoutMode === option.value}
            onClick={() => dispatch(layoutModeChanged(option.value))}
            className={cn(
              'flex cursor-pointer flex-col gap-3 rounded-xl border p-2.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              layoutMode === option.value
                ? 'border-primary bg-surface-subtle ring-1 ring-primary'
                : 'border-default bg-surface hover:border-strong hover:bg-surface-subtle/50',
            )}
          >
            <div className="min-h-24 w-full flex-1 overflow-hidden rounded-lg border border-subtle bg-surface-muted">
              {option.value === LayoutMode.MIX && (
                <div className="flex h-full flex-col">
                  <div className="flex h-4 items-center gap-1.5 border-b border-default bg-chrome px-2">
                    <span className="size-1.5 rounded-full bg-primary" />
                    <span className="h-1 w-6 rounded-xs bg-chrome-muted" />
                  </div>
                  <div className="flex flex-1">
                    <div className="w-8 space-y-1.5 border-r border-subtle bg-surface p-1.5">
                      <div className="h-1.5 w-full rounded-xs bg-primary" />
                      <div className="h-1.5 w-4/5 rounded-xs bg-skeleton" />
                      <div className="h-1.5 w-3/5 rounded-xs bg-skeleton/70" />
                    </div>
                    <div className="flex-1 p-2">
                      <div className="h-full w-full space-y-1.5 rounded-xs border border-subtle bg-surface p-1.5">
                        <div className="h-1.5 w-1/2 rounded-xs bg-skeleton" />
                        <div className="h-1 w-3/4 rounded-xs bg-skeleton/60" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {option.value === LayoutMode.SIDE && (
                <div className="flex h-full">
                  <div className="w-8 space-y-1.5 border-r border-subtle bg-chrome p-1.5">
                    <div className="h-2 w-full rounded-xs bg-primary" />
                    <div className="h-1.5 w-4/5 rounded-xs bg-chrome-muted" />
                    <div className="h-1.5 w-3/5 rounded-xs bg-chrome-subtle" />
                  </div>
                  <div className="flex flex-1 flex-col gap-1.5 p-2">
                    <div className="h-2 w-1/3 rounded-xs bg-skeleton" />
                    <div className="flex-1 space-y-1.5 rounded-xs border border-subtle bg-surface p-1.5">
                      <div className="h-1.5 w-2/3 rounded-xs bg-skeleton" />
                      <div className="h-1 w-1/2 rounded-xs bg-skeleton/60" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-start gap-2.5 px-0.5">
              {layoutMode === option.value ? (
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-[9px] text-primary-foreground">
                  <CheckOutlined />
                </span>
              ) : (
                <span className="mt-0.5 size-4 shrink-0 rounded-full border border-strong" />
              )}

              <div className="min-w-0">
                <span className="block text-sm font-semibold leading-5 text-heading">
                  {translate(option.labelKey)}
                </span>
                <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
                  {translate(option.descriptionKey)}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default LayoutModeSelector
