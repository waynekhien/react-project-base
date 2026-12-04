import { CheckOutlined } from '@ant-design/icons'
import { Typography } from 'antd'
import { NAV_THEME_OPTIONS } from '../../../constants/layout-settings.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { navThemeChanged } from '../../../store/slices/layout-settings.slice.ts'
import { NavThemeMode } from '../../../types/layout-settings.type.ts'

function NavThemeSelector() {
  const dispatch = useAppDispatch()
  const navTheme = useAppSelector((state) => state.layoutSettings.navTheme)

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
            className={cn(
              'relative flex cursor-pointer flex-col gap-3 rounded-lg border-2 p-3 text-left transition-all',
              navTheme === option.value
                ? 'border-primary bg-surface-subtle/70 shadow-sm'
                : 'border-default hover:border-strong',
            )}
          >
            <div
              className={cn(
                'relative h-16 w-full overflow-hidden rounded-md border border-default bg-surface-muted',
                option.value === NavThemeMode.REAL_DARK ? 'dark' : 'light',
              )}
            >
              <div className="h-3.5 w-full border-b border-subtle bg-surface" />
              <div className="flex h-[calc(100%-0.875rem)]">
                <div className="w-8 border-r border-subtle bg-surface p-1.5">
                  <div className="mb-1 h-1.5 w-full rounded-xs bg-primary" />
                  <div className="h-1.5 w-4/5 rounded-xs bg-skeleton" />
                </div>
                <div className="flex-1 p-2">
                  <div className="h-full w-full rounded-xs border border-subtle bg-surface" />
                </div>
              </div>
              {navTheme === option.value && (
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

export default NavThemeSelector
