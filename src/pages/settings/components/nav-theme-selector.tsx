import { CheckOutlined } from '@ant-design/icons'
import { Typography } from 'antd'
import { NAV_THEME_OPTIONS } from '../../../constants/layout-settings.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { navThemeChanged } from '../../../store/slices/layout-settings.slice.ts'

function NavThemeSelector() {
  const dispatch = useAppDispatch()
  const navTheme = useAppSelector((state) => state.layoutSettings.navTheme)
  const colorPrimary = useAppSelector((state) => state.layoutSettings.colorPrimary)

  return (
    <div className="space-y-3">
      <div>
        <Typography.Text strong className="block text-sm">
          Chế độ hiển thị
        </Typography.Text>
        <Typography.Text type="secondary" className="text-xs">
          Chuyển đổi tức thì giữa nền sáng và nền tối cho toàn bộ ứng dụng.
        </Typography.Text>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {NAV_THEME_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={navTheme === option.value}
            onClick={() => dispatch(navThemeChanged(option.value))}
            style={navTheme === option.value ? { borderColor: colorPrimary } : undefined}
            className={cn(
              'group relative flex cursor-pointer flex-col gap-3 rounded-lg border-2 p-3 text-left transition-all',
              navTheme === option.value
                ? 'bg-slate-50/70 shadow-sm dark:bg-slate-800/60'
                : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600',
            )}
          >
            <div
              className={cn(
                'relative h-16 w-full overflow-hidden rounded-md border',
                option.value === 'realDark'
                  ? 'border-slate-700 bg-slate-950'
                  : 'border-slate-200 bg-slate-100',
              )}
            >
              <div
                className={cn(
                  'h-3.5 w-full border-b',
                  option.value === 'realDark'
                    ? 'border-slate-800 bg-slate-900'
                    : 'border-slate-200 bg-white',
                )}
              />
              <div className="flex h-[calc(100%-0.875rem)]">
                <div
                  className={cn(
                    'w-8 border-r p-1.5',
                    option.value === 'realDark'
                      ? 'border-slate-800 bg-slate-900'
                      : 'border-slate-200 bg-white',
                  )}
                >
                  <div
                    className="mb-1 h-1.5 w-full rounded-xs"
                    style={{ backgroundColor: colorPrimary }}
                  />
                  <div
                    className={cn(
                      'h-1.5 w-4/5 rounded-xs',
                      option.value === 'realDark' ? 'bg-slate-700' : 'bg-slate-300',
                    )}
                  />
                </div>
                <div className="flex-1 p-2">
                  <div
                    className={cn(
                      'h-full w-full rounded-xs border',
                      option.value === 'realDark'
                        ? 'border-slate-800 bg-slate-900'
                        : 'border-slate-200 bg-white',
                    )}
                  />
                </div>
              </div>
              {navTheme === option.value && (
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

export default NavThemeSelector
