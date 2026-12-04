import { BellFilled, CheckOutlined } from '@ant-design/icons'
import { App, Button, Typography } from 'antd'
import {
  TOAST_PLACEMENT_OPTIONS,
  TOAST_PLACEMENT_PREVIEW_KEY,
} from '../../../constants/layout-settings.constant.ts'
import type { ToastPlacementOption } from '../../../constants/layout-settings.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { toastPlacementChanged } from '../../../store/slices/layout-settings.slice.ts'
import { ToastPlacement } from '../../../types/layout-settings.type.ts'

const TOAST_PREVIEW_POSITION_CLASSES: Record<ToastPlacement, string> = {
  [ToastPlacement.TOP_LEFT]: 'top-2 left-2',
  [ToastPlacement.TOP]: 'top-2 left-1/2 -translate-x-1/2',
  [ToastPlacement.TOP_RIGHT]: 'top-2 right-2',
  [ToastPlacement.BOTTOM_LEFT]: 'bottom-2 left-2',
  [ToastPlacement.BOTTOM]: 'bottom-2 left-1/2 -translate-x-1/2',
  [ToastPlacement.BOTTOM_RIGHT]: 'bottom-2 right-2',
}

function ToastPlacementSelector() {
  const { message } = App.useApp()
  const dispatch = useAppDispatch()
  const toastPlacement = useAppSelector((state) => state.layoutSettings.toastPlacement)

  const currentOption = TOAST_PLACEMENT_OPTIONS.find((option) => option.value === toastPlacement)

  function showPreviewToast(placementLabel: string) {
    message.info({
      key: TOAST_PLACEMENT_PREVIEW_KEY,
      content: `Thông báo hiển thị ở vị trí: ${placementLabel}`,
    })
  }

  function handleSelectPlacement(option: ToastPlacementOption) {
    dispatch(toastPlacementChanged(option.value))
    showPreviewToast(option.label)
  }

  function handlePreviewCurrentPlacement() {
    if (!currentOption) {
      return
    }
    showPreviewToast(currentOption.label)
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Typography.Text strong className="block text-sm">
            Vị trí hiển thị thông báo
          </Typography.Text>
          <Typography.Text type="secondary" className="text-xs">
            Chọn góc màn hình hiển thị các thông báo nhanh (toast) trên toàn ứng dụng.
          </Typography.Text>
        </div>

        <Button
          type="primary"
          icon={<BellFilled />}
          onClick={handlePreviewCurrentPlacement}
        >
          Xem thử
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TOAST_PLACEMENT_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={toastPlacement === option.value}
            onClick={() => handleSelectPlacement(option)}
            className={cn(
              'relative flex cursor-pointer flex-col gap-2.5 rounded-lg border-2 p-3 text-left transition-all',
              toastPlacement === option.value
                ? 'border-primary bg-surface-subtle/70 shadow-sm'
                : 'border-default hover:border-strong',
            )}
          >
            <div className="flex h-20 w-full flex-col overflow-hidden rounded-md border border-default bg-surface-muted">
              <div className="flex h-3.5 items-center gap-1 border-b border-default bg-chrome px-1.5">
                <span className="size-1 rounded-full bg-chrome-muted" />
                <span className="h-1 w-5 rounded-xs bg-chrome-subtle" />
              </div>

              <div className="relative flex-1 p-1.5">
                <div className="h-full w-full rounded-xs border border-subtle bg-surface" />

                <span
                  className={cn(
                    'absolute flex items-center gap-1 rounded-sm border border-primary/30 bg-surface px-1.5 py-1 shadow-xs',
                    TOAST_PREVIEW_POSITION_CLASSES[option.value],
                  )}
                >
                  <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                  <span className="h-1 w-6 rounded-xs bg-primary/70" />
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <Typography.Text strong className="text-sm">
                {option.label}
              </Typography.Text>
              {toastPlacement === option.value && (
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground shadow-xs">
                  <CheckOutlined />
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ToastPlacementSelector
