import { CheckOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import LanguageFlagIcon from '../../../components/common/language-flag-icon.tsx'
import { I18N_NAMESPACES, LANGUAGE_OPTIONS } from '../../../constants/i18n.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { localeChanged } from '../../../store/slices/layout-settings.slice.ts'

function LanguageSelector() {
  const { t: translate } = useTranslation(I18N_NAMESPACES.SETTINGS)
  const dispatch = useAppDispatch()
  const locale = useAppSelector((state) => state.layoutSettings.locale)

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
      <div>
        <h2 className="m-0 text-base font-semibold leading-6 text-heading">
          {translate('language.title')}
        </h2>
        <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
          {translate('language.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-full lg:max-w-lg">
        {LANGUAGE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={locale === option.value}
            onClick={() => dispatch(localeChanged(option.value))}
            className={cn(
              'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              locale === option.value
                ? 'border-primary bg-surface-subtle ring-1 ring-primary'
                : 'border-default bg-surface hover:border-strong hover:bg-surface-subtle/50',
            )}
          >
            {locale === option.value ? (
              <span className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-[9px] text-primary-foreground">
                <CheckOutlined />
              </span>
            ) : (
              <span className="mt-1 size-4 shrink-0 rounded-full border border-strong" />
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2.5">
                  <LanguageFlagIcon src={option.flagSrc} className="w-8 rounded-sm" />
                  <span className="truncate text-sm font-semibold leading-5 text-heading">
                    {option.nativeLabel}
                  </span>
                </span>
                <span className="shrink-0 rounded-sm bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none text-foreground-secondary">
                  {option.shortCode}
                </span>
              </div>
              <p className="mt-1 mb-0 text-xs leading-4 text-foreground-muted">
                {translate(option.descriptionKey)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default LanguageSelector
