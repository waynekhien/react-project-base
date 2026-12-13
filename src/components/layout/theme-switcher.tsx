import { CheckOutlined } from '@ant-design/icons'
import { Dropdown, Tooltip } from 'antd'
import type { DropdownProps, MenuProps, TooltipProps } from 'antd'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { NAV_THEME_OPTIONS } from '../../constants/layout-settings.constant.ts'
import { ThemeSwitcherPlacement } from '../../constants/layout.constant.ts'
import { cn } from '../../lib/cn.ts'
import { isNavThemeMode } from '../../lib/layout-settings-storage.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { navThemeChanged } from '../../store/slices/layout-settings.slice.ts'
import ThemeModeIcon from '../common/theme-mode-icon.tsx'

const DROPDOWN_TRIGGERS: DropdownProps['trigger'] = ['click']
const DROPDOWN_CLASS_NAMES: DropdownProps['classNames'] = { root: 'min-w-44' }

interface PlacementConfig {
  dropdownPlacement: DropdownProps['placement']
  tooltipPlacement: TooltipProps['placement']
  buttonClassName: string
}

function getPlacementConfig(
  placement: ThemeSwitcherPlacement,
  collapsed: boolean,
): PlacementConfig {
  switch (placement) {
    case ThemeSwitcherPlacement.SIDER:
      return {
        dropdownPlacement: collapsed ? 'topLeft' : 'topRight',
        tooltipPlacement: 'right',
        buttonClassName: collapsed ? 'block w-full' : 'inline-flex shrink-0',
      }
    case ThemeSwitcherPlacement.HEADER:
      return {
        dropdownPlacement: 'bottomRight',
        tooltipPlacement: 'bottomRight',
        buttonClassName: 'inline-flex shrink-0',
      }
  }
}

interface ThemeSwitcherProps {
  placement?: ThemeSwitcherPlacement
  collapsed?: boolean
}

function ThemeSwitcher({
  placement = ThemeSwitcherPlacement.HEADER,
  collapsed = false,
}: ThemeSwitcherProps) {
  const { t: translateCommon } = useTranslation()
  const { t: translateSettings } = useTranslation(I18N_NAMESPACES.SETTINGS)
  const dispatch = useAppDispatch()
  const navTheme = useAppSelector((state) => state.layoutSettings.navTheme)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isTooltipOpen, setIsTooltipOpen] = useState(false)

  const activeOption =
    NAV_THEME_OPTIONS.find((option) => option.value === navTheme) ?? NAV_THEME_OPTIONS[0]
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
    if (isNavThemeMode(key) && key !== navTheme) {
      dispatch(navThemeChanged(key))
    }
  }

  const menuItems: MenuProps['items'] = NAV_THEME_OPTIONS.map((option) => ({
    key: option.value,
    label: (
      <div
        className={cn(
          'flex items-center justify-between gap-3 py-0.5',
          option.value === navTheme ? 'text-primary' : 'text-heading',
        )}
      >
        <div className="flex items-center gap-2.5">
          <ThemeModeIcon
            mode={option.value}
            className={cn(
              'size-4.5',
              option.value === navTheme ? 'text-primary' : 'text-foreground-muted',
            )}
          />
          <span
            className={cn(
              'text-sm leading-5',
              option.value === navTheme ? 'font-semibold' : 'font-medium',
            )}
          >
            {translateSettings(option.labelKey)}
          </span>
        </div>
        {option.value === navTheme && <CheckOutlined className="text-xs text-primary" />}
      </div>
    ),
  }))

  let buttonContent: ReactNode

  switch (placement) {
    case ThemeSwitcherPlacement.SIDER:
      buttonContent = collapsed ? (
        <span className="flex h-10 w-full items-center justify-center">
          <ThemeModeIcon mode={activeOption.value} />
        </span>
      ) : (
        <span className="inline-flex size-9 items-center justify-center">
          <ThemeModeIcon mode={activeOption.value} />
        </span>
      )
      break

    case ThemeSwitcherPlacement.HEADER:
      buttonContent = (
        <span className="inline-flex size-10 items-center justify-center sm:size-11">
          <ThemeModeIcon mode={activeOption.value} />
        </span>
      )
      break
  }

  const tooltipTitle = `${translateCommon('themeSwitcher.tooltip')}: ${translateSettings(activeOption.labelKey)}`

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
        aria-label={translateCommon('themeSwitcher.ariaLabel')}
        aria-expanded={isDropdownOpen}
        className={cn(
          'cursor-pointer rounded-md border-0 bg-transparent p-0 text-left text-nav-foreground outline-none transition-colors hover:bg-surface-hover hover:text-heading focus-visible:ring-2 focus-visible:ring-primary/50',
          placementConfig.buttonClassName,
          isDropdownOpen && 'bg-surface-hover text-heading',
        )}
      >
        <Tooltip
          placement={placementConfig.tooltipPlacement}
          title={tooltipTitle}
          open={isTooltipOpen}
          onOpenChange={handleTooltipOpenChange}
        >
          {buttonContent}
        </Tooltip>
      </button>
    </Dropdown>
  )
}

export default ThemeSwitcher
