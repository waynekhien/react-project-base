import { CheckOutlined } from '@ant-design/icons'
import { Alert, Typography } from 'antd'
import { LAYOUT_MODE_OPTIONS } from '../../../constants/layout-settings.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { layoutModeChanged } from '../../../store/slices/layout-settings.slice.ts'
import { LayoutMode } from '../../../types/layout-settings.type.ts'

function LayoutModeSelector() {
  const dispatch = useAppDispatch()
  const layoutMode = useAppSelector((state) => state.layoutSettings.layoutMode)

  return (
    <div className="space-y-3">
      <div>
        <Typography.Text strong className="block text-sm">
          Cấu trúc điều hướng
        </Typography.Text>
        <Typography.Text type="secondary" className="text-xs">
          Chọn vị trí thanh menu phù hợp với thói quen làm việc của bạn.
        </Typography.Text>
      </div>

      <Alert
        type="info"
        showIcon
        title="Chỉ áp dụng cho màn hình lớn."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {LAYOUT_MODE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={layoutMode === option.value}
            onClick={() => dispatch(layoutModeChanged(option.value))}
            className={cn(
              'relative flex cursor-pointer flex-col gap-3 rounded-lg border-2 p-3 text-left transition-all',
              layoutMode === option.value
                ? 'border-primary bg-surface-subtle/70 shadow-sm'
                : 'border-default hover:border-strong',
            )}
          >
            <div className="relative h-20 w-full overflow-hidden rounded-md border border-default bg-surface-muted">
              {option.value === LayoutMode.MIX && (
                <div className="flex h-full flex-col">
                  <div className="flex h-4 items-center gap-1 border-b border-default bg-chrome px-1.5">
                    <span className="size-1.5 rounded-full bg-primary" />
                    <span className="h-1 w-6 rounded-xs bg-chrome-muted" />
                  </div>
                  <div className="flex flex-1">
                    <div className="w-7 space-y-1 border-r border-subtle bg-surface p-1.5">
                      <div className="h-1.5 w-full rounded-xs bg-primary" />
                      <div className="h-1.5 w-4/5 rounded-xs bg-skeleton" />
                    </div>
                    <div className="flex-1 p-1.5">
                      <div className="h-full w-full rounded-xs border border-subtle bg-surface" />
                    </div>
                  </div>
                </div>
              )}

              {option.value === LayoutMode.SIDE && (
                <div className="flex h-full">
                  <div className="w-7 space-y-1.5 border-r border-subtle bg-chrome p-1.5">
                    <div className="h-2 w-full rounded-xs bg-primary" />
                    <div className="h-1.5 w-4/5 rounded-xs bg-chrome-muted" />
                    <div className="h-1.5 w-3/5 rounded-xs bg-chrome-subtle" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="h-3.5 border-b border-subtle bg-surface" />
                    <div className="flex-1 p-1.5">
                      <div className="h-full w-full rounded-xs border border-subtle bg-surface" />
                    </div>
                  </div>
                </div>
              )}

              {option.value === LayoutMode.TOP && (
                <div className="flex h-full flex-col">
                  <div className="flex h-4 items-center gap-1.5 border-b border-default bg-chrome px-1.5">
                    <span className="h-1.5 w-4 rounded-xs bg-primary" />
                    <span className="h-1.5 w-4 rounded-xs bg-chrome-muted" />
                    <span className="h-1.5 w-4 rounded-xs bg-chrome-subtle" />
                  </div>
                  <div className="flex-1 p-2">
                    <div className="mx-auto h-full w-4/5 rounded-xs border border-subtle bg-surface" />
                  </div>
                </div>
              )}

              {layoutMode === option.value && (
                <span className="absolute right-1.5 bottom-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground shadow-xs">
                  <CheckOutlined />
                </span>
              )}
            </div>

            <div>
              <Typography.Text strong className="block text-sm">
                {option.label}
              </Typography.Text>
              <Typography.Text type="secondary" className="text-xs">
                {option.description}
              </Typography.Text>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default LayoutModeSelector
