import { IdcardFilled, LoadingOutlined, RightSquareFilled } from '@ant-design/icons'
import { Avatar, Dropdown, Tooltip } from 'antd'
import type { DropdownProps, MenuProps } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  MENU_USER_INFO_ACTION_KEYS,
  MenuUserInfoPlacement,
} from '../../constants/layout.constant.ts'
import { ROUTES } from '../../constants/routes.constant.ts'
import { useAuth } from '../../hooks/auth/use-auth.ts'
import { getAvatarInitials } from '../../lib/avatar.ts'
import { cn } from '../../lib/cn.ts'

const AVATAR_SIZE_PX = 32
const DROPDOWN_TRIGGERS: ['click'] = ['click']
const DROPDOWN_CLASS_NAMES: DropdownProps['classNames'] = {
  root: 'min-w-60',
  menu: 'bg-surface-gradient',
}

interface MenuUserInfoProps {
  placement?: MenuUserInfoPlacement
  collapsed?: boolean
}

function MenuUserInfo({
  placement = MenuUserInfoPlacement.HEADER,
  collapsed = false,
}: MenuUserInfoProps) {
  const { t: translate } = useTranslation()
  const navigate = useNavigate()
  const { user, logout, isLoggingOut } = useAuth()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isTooltipOpen, setIsTooltipOpen] = useState(false)

  if (!user) {
    return null
  }

  const avatarText = getAvatarInitials(user.name) || getAvatarInitials(user.email)
  const isSider = placement === MenuUserInfoPlacement.SIDER
  const isCollapsedSider = isSider && collapsed
  const tooltipPlacement = isSider ? 'right' : 'bottomRight'
  const dropdownPlacement = isSider ? 'topLeft' : 'bottomRight'

  function handleDropdownOpenChange(nextOpen: boolean) {
    setIsDropdownOpen(nextOpen)
    if (nextOpen) {
      setIsTooltipOpen(false)
    }
  }

  function handleTooltipOpenChange(nextOpen: boolean) {
    if (isDropdownOpen) {
      setIsTooltipOpen(false)
      return
    }

    setIsTooltipOpen(nextOpen)
  }

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    setIsDropdownOpen(false)
    if (key === MENU_USER_INFO_ACTION_KEYS.PROFILE) {
      void navigate(ROUTES.ACCOUNT)
      return
    }

    if (key === MENU_USER_INFO_ACTION_KEYS.LOGOUT) {
      logout()
    }
  }

  const menuItems: MenuProps['items'] = [
    {
      key: MENU_USER_INFO_ACTION_KEYS.PROFILE_SUMMARY,
      type: 'group',
      label: (
        <div className="flex max-w-60 items-center gap-2.5 py-0.5">
          <Avatar
            size={AVATAR_SIZE_PX}
            className="shrink-0 bg-primary text-xs font-semibold text-primary-foreground"
          >
            {avatarText}
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-sm font-semibold leading-5 text-heading">
              {user.name}
            </span>
            <span className="truncate text-xs font-medium leading-4 text-foreground-muted">
              {user.email}
            </span>
          </div>
        </div>
      ),
    },
    {
      type: 'divider',
    },
    {
      key: MENU_USER_INFO_ACTION_KEYS.PROFILE,
      label: translate('userMenu.profile'),
      icon: <IdcardFilled />,
      disabled: isLoggingOut,
    },
    {
      key: MENU_USER_INFO_ACTION_KEYS.LOGOUT,
      label: translate('userMenu.logout'),
      icon: isLoggingOut ? <LoadingOutlined spin /> : <RightSquareFilled />,
      danger: true,
      disabled: isLoggingOut,
    },
  ]

  return (
    <Dropdown
      trigger={DROPDOWN_TRIGGERS}
      placement={dropdownPlacement}
      open={isDropdownOpen}
      onOpenChange={handleDropdownOpenChange}
      disabled={isLoggingOut}
      classNames={DROPDOWN_CLASS_NAMES}
      menu={{ items: menuItems, onClick: handleMenuClick }}
    >
      <button
        type="button"
        disabled={isLoggingOut}
        aria-label={translate('userMenu.openAriaLabel')}
        aria-expanded={isDropdownOpen}
        className={cn(
          'block cursor-pointer rounded-md border-0 bg-transparent p-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-wait disabled:opacity-70',
          isSider ? 'w-full' : 'sm:w-60',
        )}
      >
        <Tooltip
          placement={tooltipPlacement}
          title={translate('userMenu.tooltip')}
          open={isTooltipOpen}
          onOpenChange={handleTooltipOpenChange}
        >
          {isCollapsedSider ? (
            <span
              className={cn(
                'flex w-full items-center justify-center rounded-md py-1 transition-colors hover:bg-surface-hover',
                isDropdownOpen && 'bg-surface-hover',
              )}
            >
              <Avatar
                size={AVATAR_SIZE_PX}
                className="shrink-0 bg-primary text-xs font-semibold text-primary-foreground"
              >
                {isLoggingOut ? <LoadingOutlined spin /> : avatarText}
              </Avatar>
            </span>
          ) : (
            <span
              className={cn(
                'flex h-auto w-full min-w-0 items-center gap-2.5 rounded-md px-2 py-1 leading-normal transition-colors hover:bg-surface-hover',
                isSider && 'py-1.5',
                isDropdownOpen && 'bg-surface-hover',
              )}
            >
              <Avatar
                size={AVATAR_SIZE_PX}
                className="shrink-0 bg-primary text-xs font-semibold text-primary-foreground"
              >
                {isLoggingOut ? <LoadingOutlined spin /> : avatarText}
              </Avatar>

              <span
                className={cn(
                  'min-w-0 flex-col text-left leading-normal',
                  isSider ? 'flex flex-1' : 'hidden sm:flex sm:flex-1',
                )}
              >
                <span className="truncate text-sm font-semibold leading-5 text-heading">
                  {user.name}
                </span>
                <span className="truncate text-xs leading-4 text-foreground-muted">
                  {user.email}
                </span>
              </span>
            </span>
          )}
        </Tooltip>
      </button>
    </Dropdown>
  )
}

export default MenuUserInfo
