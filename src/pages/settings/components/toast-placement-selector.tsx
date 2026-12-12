import { BellFilled, CheckOutlined } from '@ant-design/icons'
import { App, Button, theme } from 'antd'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import {
  TOAST_PLACEMENT_OPTIONS,
  TOAST_PLACEMENT_PREVIEW_KEY,
} from '../../../constants/layout-settings.constant.ts'
import type { ToastPlacementOption } from '../../../constants/layout-settings.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { toastPlacementChanged } from '../../../store/slices/layout-settings.slice.ts'

function ToastPlacementSelector() {
  const { t: translate } = useTranslation(I18N_NAMESPACES.SETTINGS)
  const { message } = App.useApp()
  const { token } = theme.useToken()
  const dispatch = useAppDispatch()
  const toastPlacement = useAppSelector((state) => state.layoutSettings.toastPlacement)

  const currentOption = TOAST_PLACEMENT_OPTIONS.find((option) => option.value === toastPlacement)
  const windowDots = [
    { id: 'close', color: token.colorError },
    { id: 'minimize', color: token.colorWarning },
    { id: 'maximize', color: token.colorSuccess },
  ]

  function showPreviewToast(placementLabel: string): void {
    message.info({
      key: TOAST_PLACEMENT_PREVIEW_KEY,
      content: translate('toastPlacement.previewMessage', { placement: placementLabel }),
    })
  }

  function handleSelectPlacement(option: ToastPlacementOption): void {
    dispatch(toastPlacementChanged(option.value))
    showPreviewToast(translate(option.labelKey))
  }

  function handlePreviewCurrentPlacement(): void {
    if (!currentOption) {
      return
    }
    showPreviewToast(translate(currentOption.labelKey))
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="m-0 text-base font-semibold leading-6 text-heading">
            {translate('toastPlacement.title')}
          </h2>
          <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
            {translate('toastPlacement.subtitle')}
          </p>
        </div>

        <Button
          type="primary"
          htmlType="button"
          size="small"
          icon={<BellFilled />}
          onClick={handlePreviewCurrentPlacement}
        >
          {translate('toastPlacement.previewButton')}
        </Button>
      </div>

      <div className="mt-4 flex flex-1 flex-col overflow-hidden rounded-xl border border-default bg-surface-muted/70">
        <div className="flex h-7 items-center border-b border-subtle bg-surface px-3">
          <div aria-hidden="true" className="flex items-center gap-1.5">
            {windowDots.map((dot) => (
              <span
                key={dot.id}
                className="size-2 rounded-full"
                style={{ backgroundColor: dot.color }}
              />
            ))}
          </div>
        </div>

        <div className="relative flex min-h-44 flex-1 p-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 opacity-45"
          >
            <span className="h-1.5 w-24 rounded-full bg-skeleton" />
            <span className="h-1.5 w-16 rounded-full bg-skeleton/70" />
          </div>

          <div className="relative z-10 grid flex-1 grid-cols-3 content-between gap-2 sm:gap-2.5">
            {TOAST_PLACEMENT_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={toastPlacement === option.value}
                onClick={() => handleSelectPlacement(option)}
                className={cn(
                  'flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-[11px] font-semibold leading-none transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-3 sm:text-xs',
                  toastPlacement === option.value
                    ? 'border-primary bg-surface text-heading shadow-sm ring-1 ring-primary'
                    : 'border-dashed border-strong/80 bg-surface/60 text-foreground-muted hover:border-primary/60 hover:bg-surface hover:text-heading',
                )}
              >
                {toastPlacement === option.value && (
                  <span className="flex size-3.5 shrink-0 items-center justify-center rounded-full bg-primary text-[8px] text-primary-foreground">
                    <CheckOutlined />
                  </span>
                )}
                <span className="truncate">{translate(option.labelKey)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ToastPlacementSelector
