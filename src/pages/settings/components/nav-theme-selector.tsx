import { Typography } from 'antd'
import { NAV_THEME_OPTIONS } from '../../../constants/layout-settings.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { navThemeChanged } from '../../../store/slices/layout-settings.slice.ts'
import NavThemePreview from './nav-theme-preview.tsx'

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
          Chuyển đổi giữa nền sáng, nền tối hoặc tự động đồng bộ theo hệ thống.
        </Typography.Text>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
            <NavThemePreview mode={option.value} selected={navTheme === option.value} />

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
