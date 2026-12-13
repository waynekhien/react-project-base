import { CheckOutlined, DownOutlined } from '@ant-design/icons'
import { Dropdown, Tooltip } from 'antd'
import type { DropdownProps, MenuProps, TooltipProps } from 'antd'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LANGUAGE_OPTIONS } from '../../constants/i18n.constant.ts'
import { LanguageSwitcherPlacement } from '../../constants/layout.constant.ts'
import { cn } from '../../lib/cn.ts'
import { isAppLocale } from '../../lib/locale.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { localeChanged } from '../../store/slices/layout-settings.slice.ts'
import LanguageFlagIcon from '../common/language-flag-icon.tsx'

const DROPDOWN_TRIGGERS: DropdownProps['trigger'] = ['click']
const DROPDOWN_CLASS_NAMES: DropdownProps['classNames'] = { root: 'min-w-44' }

interface PlacementConfig {
  dropdownPlacement: DropdownProps['placement']
  tooltipPlacement?: TooltipProps['placement']
  showLocaleInTooltip: boolean
  buttonClassName: string
  openButtonClassName: string
}

function getPlacementConfig(
  placement: LanguageSwitcherPlacement,
  collapsed: boolean,
): PlacementConfig {
  switch (placement) {
    case LanguageSwitcherPlacement.SIDER:
      return {
        dropdownPlacement: 'topLeft',
        tooltipPlacement: 'right',
        showLocaleInTooltip: collapsed,
        buttonClassName:
          'block w-full rounded-md border-0 bg-transparent text-nav-foreground hover:bg-surface-hover hover:text-heading',
        openButtonClassName: 'bg-surface-hover text-heading',
      }
    case LanguageSwitcherPlacement.AUTH:
      return {
        dropdownPlacement: 'bottomRight',
        showLocaleInTooltip: false,
        buttonClassName:
          'inline-flex rounded-lg border border-default bg-surface text-heading shadow-xs hover:border-strong hover:bg-surface-subtle',
        openButtonClassName: 'border-primary bg-surface-subtle',
      }
    case LanguageSwitcherPlacement.HEADER:
      return {
        dropdownPlacement: 'bottomRight',
        tooltipPlacement: 'bottomRight',
        showLocaleInTooltip: true,
        buttonClassName:
          'inline-flex rounded-md border-0 bg-transparent text-nav-foreground hover:bg-surface-hover hover:text-heading',
        openButtonClassName: 'bg-surface-hover text-heading',
      }
  }
}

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
  const placementConfig = getPlacementConfig(placement, collapsed)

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
      <div
        className={cn(
          'flex items-center justify-between gap-3 py-0.5',
          option.value === locale ? 'text-primary' : 'text-heading',
        )}
      >
        <div className="flex items-center gap-2.5">
          <LanguageFlagIcon src={option.flagSrc} className="w-6" />
          <span
            className={cn(
              'text-sm leading-5',
              option.value === locale ? 'font-semibold' : 'font-medium',
            )}
          >
            {option.nativeLabel}
          </span>
        </div>
        {option.value === locale && <CheckOutlined className="text-xs text-primary" />}
      </div>
    ),
  }))

  let buttonContent: ReactNode

  switch (placement) {
    case LanguageSwitcherPlacement.SIDER:
      buttonContent = collapsed ? (
        <span className="flex h-10 w-full items-center justify-center">
          <LanguageFlagIcon src={activeOption.flagSrc} className="w-8 rounded-sm" />
        </span>
      ) : (
        <span className="flex h-10 w-full items-center justify-between gap-2 pr-3 pl-2 text-sm">
          <span className="flex min-w-0 items-center gap-2.5">
            <LanguageFlagIcon src={activeOption.flagSrc} className="w-8 rounded-sm" />
            <span className="truncate font-medium">{activeOption.nativeLabel}</span>
          </span>
          <span className="inline-flex shrink-0 text-xs text-foreground-muted">
            <DownOutlined />
          </span>
        </span>
      )
      break

    case LanguageSwitcherPlacement.AUTH:
      buttonContent = (
        <span className="inline-flex h-11 items-center gap-2.5 px-3.5 text-sm font-semibold">
          <LanguageFlagIcon src={activeOption.flagSrc} className="w-8 rounded-sm" />
          <span>{activeOption.nativeLabel}</span>
          <span className="inline-flex text-xs text-foreground-subtle">
            <DownOutlined />
          </span>
        </span>
      )
      break

    case LanguageSwitcherPlacement.HEADER:
      buttonContent = (
        <span className="inline-flex h-10 items-center justify-center px-2 sm:h-11">
          <LanguageFlagIcon src={activeOption.flagSrc} className="w-8 rounded-sm" />
        </span>
      )
      break
  }

  const tooltipTitle = placementConfig.showLocaleInTooltip
    ? `${translate('languageSwitcher.tooltip')}: ${activeOption.nativeLabel}`
    : translate('languageSwitcher.tooltip')

  return (
    <Dropdown
      trigger={DROPDOWN_TRIGGERS}
      placement={placementConfig.dropdownPlacement}
      open={isDropdownOpen}
      onOpenChange={handleDropdownOpenChange}
      classNames={DROPDOWN_CLASS_NAMES}
      menu={{ items: menuItems, onClick: handleMenuClick }}
    >
      <button
        type="button"
        aria-label={translate('languageSwitcher.ariaLabel')}
        aria-expanded={isDropdownOpen}
        className={cn(
          'cursor-pointer p-0 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50',
          placementConfig.buttonClassName,
          isDropdownOpen && placementConfig.openButtonClassName,
        )}
      >
        {placementConfig.tooltipPlacement ? (
          <Tooltip
            placement={placementConfig.tooltipPlacement}
            title={tooltipTitle}
            open={isTooltipOpen}
            onOpenChange={handleTooltipOpenChange}
          >
            {buttonContent}
          </Tooltip>
        ) : (
          buttonContent
        )}
      </button>
    </Dropdown>
  )
}

export default LanguageSwitcher
