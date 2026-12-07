import { Avatar, Tooltip } from 'antd'
import { MENU_USER_INFO_COPY, MenuUserInfoPlacement } from '../constants/layout.constant.ts'
import { useAuth } from '../hooks/use-auth.ts'
import { getAvatarInitials } from '../lib/avatar.ts'
import { cn } from '../lib/cn.ts'

const AVATAR_SIZE_PX = 32

interface MenuUserInfoProps {
  placement?: MenuUserInfoPlacement
  collapsed?: boolean
}

function MenuUserInfo({
  placement = MenuUserInfoPlacement.HEADER,
  collapsed = false,
}: MenuUserInfoProps) {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  const avatarText = getAvatarInitials(user.name) || getAvatarInitials(user.email)
  const isSider = placement === MenuUserInfoPlacement.SIDER
  const tooltipPlacement = isSider ? 'right' : 'bottomRight'

  if (isSider && collapsed) {
    return (
      <Tooltip placement={tooltipPlacement} title={MENU_USER_INFO_COPY.TOOLTIP_TITLE}>
        <div className="flex w-full cursor-pointer items-center justify-center rounded-md py-1 transition-colors hover:bg-surface-hover">
          <Avatar
            size={AVATAR_SIZE_PX}
            className="shrink-0 bg-primary text-xs font-semibold text-primary-foreground"
          >
            {avatarText}
          </Avatar>
        </div>
      </Tooltip>
    )
  }

  return (
    <Tooltip placement={tooltipPlacement} title={MENU_USER_INFO_COPY.TOOLTIP_TITLE}>
      <div
        className={cn(
          'flex h-auto cursor-pointer items-center gap-2.5 rounded-md px-2 py-1 leading-normal transition-colors hover:bg-surface-hover',
          isSider ? 'w-full min-w-0 py-1.5' : 'max-w-60',
        )}
      >
        <Avatar
          size={AVATAR_SIZE_PX}
          className="shrink-0 bg-primary text-xs font-semibold text-primary-foreground"
        >
          {avatarText}
        </Avatar>

        <div
          className={cn(
            'min-w-0 flex-col text-left leading-normal',
            isSider ? 'flex flex-1' : 'hidden sm:flex',
          )}
        >
          <span className="truncate text-sm font-semibold leading-5 text-heading">{user.name}</span>
          <span className="truncate text-xs leading-4 text-foreground-muted">{user.email}</span>
        </div>
      </div>
    </Tooltip>
  )
}

export default MenuUserInfo
