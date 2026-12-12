import { CheckOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { NAV_THEME_OPTIONS } from '../../../constants/layout-settings.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { navThemeChanged } from '../../../store/slices/layout-settings.slice.ts'
import NavThemePreview from './nav-theme-preview.tsx'

function NavThemeSelector() {
  const { t: translate } = useTranslation(I18N_NAMESPACES.SETTINGS)
  const dispatch = useAppDispatch()
  const navTheme = useAppSelector((state) => state.layoutSettings.navTheme)

  return (
    <div className="flex flex-col gap-3.5">
      <div>
        <h3 className="m-0 text-sm font-semibold leading-5 text-heading">
          {translate('navTheme.title')}
        </h3>
        <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
          {translate('navTheme.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {NAV_THEME_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={navTheme === option.value}
            onClick={() => dispatch(navThemeChanged(option.value))}
            className={cn(
              'flex cursor-pointer flex-col gap-2.5 rounded-xl border p-2.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              navTheme === option.value
                ? 'border-primary bg-surface-subtle ring-1 ring-primary'
                : 'border-default bg-surface hover:border-strong hover:bg-surface-subtle/50',
            )}
          >
            <NavThemePreview mode={option.value} />

            <div className="flex items-start gap-2.5 px-0.5">
              {navTheme === option.value ? (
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

export default NavThemeSelector
