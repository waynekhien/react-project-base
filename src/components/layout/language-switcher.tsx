import { CheckOutlined, DownOutlined, GlobalOutlined } from '@ant-design/icons'
import { Dropdown, Tooltip } from 'antd'
import type { MenuProps } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LANGUAGE_OPTIONS } from '../../constants/i18n.constant.ts'
import { LanguageSwitcherPlacement } from '../../constants/layout.constant.ts'
import { cn } from '../../lib/cn.ts'
import { isAppLocale } from '../../lib/locale.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { localeChanged } from '../../store/slices/layout-settings.slice.ts'

interface LanguageSwitcherProps {
  placement?: LanguageSwitcherPlacement
  collapsed?: boolean
}

function LanguageSwitcher({
  placement = LanguageSwitcherPlacement.HEADER,
  collapsed = false,
}: LanguageSwitcherProps) {
  const { t: translate } = useTranslation()
  const dispatch = useAppDispatch()
  const locale = useAppSelector((state) => state.layoutSettings.locale)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isTooltipOpen, setIsTooltipOpen] = useState(false)

  const activeOption =
    LANGUAGE_OPTIONS.find((option) => option.value === locale) ?? LANGUAGE_OPTIONS[0]

  const isSider = placement === LanguageSwitcherPlacement.SIDER
  const isAuth = placement === LanguageSwitcherPlacement.AUTH
  const isCollapsedSider = isSider && collapsed
  const dropdownPlacement = isSider ? 'topLeft' : 'bottomRight'
  const tooltipPlacement = isSider ? 'right' : 'bottomRight'

  function handleDropdownOpenChange(nextOpen: boolean): void {
    setIsDropdownOpen(nextOpen)
    if (nextOpen) {
      setIsTooltipOpen(false)
    }
  }

  function handleTooltipOpenChange(nextOpen: boolean): void {
    if (isDropdownOpen) {
      setIsTooltipOpen(false)
      return
    }

    setIsTooltipOpen(nextOpen)
  }

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    setIsDropdownOpen(false)
    if (isAppLocale(key) && key !== locale) {
      dispatch(localeChanged(key))
    }
  }

  const menuItems: MenuProps['items'] = LANGUAGE_OPTIONS.map((option) => ({
    key: option.value,
    label: (
      <div className="flex items-center justify-between gap-3 py-0.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex w-7 justify-center rounded-sm bg-surface-muted px-1 py-0.5 font-mono text-[11px] font-semibold leading-none text-foreground-secondary">
            {option.shortCode}
          </span>
          <span
            className={cn(
              'text-sm leading-5',
              option.value === locale ? 'font-semibold text-primary' : 'font-medium text-heading',
            )}
          >
            {option.nativeLabel}
          </span>
        </div>
        {option.value === locale && <CheckOutlined className="text-xs text-primary" />}
      </div>
    ),
  }))

  const buttonContent = isCollapsedSider ? (
    <span className="flex w-full items-center justify-center py-1.5 text-base">
      <GlobalOutlined />
    </span>
  ) : isSider ? (
    <span className="flex w-full items-center justify-between gap-2 px-2 py-1.5 text-sm">
      <span className="flex min-w-0 items-center gap-2">
        <GlobalOutlined className="shrink-0 text-base" />
        <span className="truncate font-medium">{activeOption.nativeLabel}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-semibold text-foreground-muted">
        <span>{activeOption.shortCode}</span>
        <DownOutlined className="text-[10px]" />
      </span>
    </span>
  ) : isAuth ? (
    <span className="inline-flex h-9 items-center gap-2 px-3 text-xs font-semibold">
      <GlobalOutlined className="text-sm text-primary" />
      <span>{activeOption.nativeLabel}</span>
      <DownOutlined className="text-[10px] text-foreground-subtle" />
    </span>
  ) : (
    <span className="inline-flex h-8 items-center gap-1.5 px-2 text-sm font-semibold">
      <GlobalOutlined className="text-base" />
      <span className="font-mono text-xs leading-none">{activeOption.shortCode}</span>
      <DownOutlined className="text-[10px] text-foreground-subtle" />
    </span>
  )

  return (
    <Dropdown
      trigger={['click']}
      placement={dropdownPlacement}
      open={isDropdownOpen}
      onOpenChange={handleDropdownOpenChange}
      classNames={{ root: 'min-w-44' }}
      menu={{ items: menuItems, onClick: handleMenuClick }}
    >
      <button
        type="button"
        aria-label={translate('languageSwitcher.ariaLabel')}
        aria-expanded={isDropdownOpen}
        className={cn(
          'cursor-pointer p-0 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50',
          isAuth &&
            'inline-flex rounded-lg border border-default bg-surface text-heading shadow-xs hover:border-strong hover:bg-surface-subtle',
          isAuth && isDropdownOpen && 'border-primary bg-surface-subtle',
          !isSider &&
            !isAuth &&
            'inline-flex rounded-md border-0 bg-transparent text-nav-foreground hover:bg-surface-hover hover:text-heading',
          !isSider && !isAuth && isDropdownOpen && 'bg-surface-hover text-heading',
          isSider &&
            'block w-full rounded-md border-0 bg-transparent text-nav-foreground hover:bg-surface-hover hover:text-heading',
          isSider && isDropdownOpen && 'bg-surface-hover text-heading',
        )}
      >
        {isAuth ? (
          buttonContent
        ) : (
          <Tooltip
            placement={tooltipPlacement}
            title={
              isCollapsedSider
                ? `${translate('languageSwitcher.tooltip')}: ${activeOption.nativeLabel}`
                : translate('languageSwitcher.tooltip')
            }
            open={isTooltipOpen}
            onOpenChange={handleTooltipOpenChange}
          >
            {buttonContent}
          </Tooltip>
        )}
      </button>
    </Dropdown>
  )
}

export default LanguageSwitcher
