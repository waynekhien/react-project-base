import { CheckOutlined } from '@ant-design/icons'
import { Alert, Typography } from 'antd'
import { LAYOUT_MODE_OPTIONS } from '../../../constants/layout-settings.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { layoutModeChanged } from '../../../store/slices/layout-settings.slice.ts'

function LayoutModeSelector() {
  const dispatch = useAppDispatch()
  const layoutMode = useAppSelector((state) => state.layoutSettings.layoutMode)
  const colorPrimary = useAppSelector((state) => state.layoutSettings.colorPrimary)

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
            style={layoutMode === option.value ? { borderColor: colorPrimary } : undefined}
            className={cn(
              'relative flex cursor-pointer flex-col gap-3 rounded-lg border-2 p-3 text-left transition-all',
              layoutMode === option.value
                ? 'bg-slate-50/70 shadow-sm dark:bg-slate-800/60'
                : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600',
            )}
          >
            <div className="relative h-20 w-full overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-950">
              {option.value === 'mix' && (
                <div className="flex h-full flex-col">
                  <div className="flex h-4 items-center gap-1 border-b border-slate-200 bg-slate-800 px-1.5 dark:border-slate-700 dark:bg-slate-900">
                    <span
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: colorPrimary }}
                    />
                    <span className="h-1 w-6 rounded-xs bg-slate-500" />
                  </div>
                  <div className="flex flex-1">
                    <div className="w-7 space-y-1 border-r border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
                      <div
                        className="h-1.5 w-full rounded-xs"
                        style={{ backgroundColor: colorPrimary }}
                      />
                      <div className="h-1.5 w-4/5 rounded-xs bg-slate-300 dark:bg-slate-700" />
                    </div>
                    <div className="flex-1 p-1.5">
                      <div className="h-full w-full rounded-xs border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
                    </div>
                  </div>
                </div>
              )}

              {option.value === 'side' && (
                <div className="flex h-full">
                  <div className="w-7 space-y-1.5 border-r border-slate-200 bg-slate-800 p-1.5 dark:border-slate-800 dark:bg-slate-900">
                    <div
                      className="h-2 w-full rounded-xs"
                      style={{ backgroundColor: colorPrimary }}
                    />
                    <div className="h-1.5 w-4/5 rounded-xs bg-slate-500" />
                    <div className="h-1.5 w-3/5 rounded-xs bg-slate-600" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="h-3.5 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
                    <div className="flex-1 p-1.5">
                      <div className="h-full w-full rounded-xs border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
                    </div>
                  </div>
                </div>
              )}

              {option.value === 'top' && (
                <div className="flex h-full flex-col">
                  <div className="flex h-4 items-center gap-1.5 border-b border-slate-200 bg-slate-800 px-1.5 dark:border-slate-700 dark:bg-slate-900">
                    <span
                      className="h-1.5 w-4 rounded-xs"
                      style={{ backgroundColor: colorPrimary }}
                    />
                    <span className="h-1.5 w-4 rounded-xs bg-slate-500" />
                    <span className="h-1.5 w-4 rounded-xs bg-slate-600" />
                  </div>
                  <div className="flex-1 p-2">
                    <div className="mx-auto h-full w-4/5 rounded-xs border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
                  </div>
                </div>
              )}

              {layoutMode === option.value && (
                <span
                  className="absolute right-1.5 bottom-1.5 flex size-5 items-center justify-center rounded-full text-[10px] text-white shadow-xs"
                  style={{ backgroundColor: colorPrimary }}
                >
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
