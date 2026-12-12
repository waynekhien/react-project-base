import { SearchOutlined } from '@ant-design/icons'
import { Tooltip } from 'antd'
import { useTranslation } from 'react-i18next'
import { MenuSearchPlacement } from '../../constants/layout.constant.ts'
import { cn } from '../../lib/cn.ts'

interface MenuSearchProps {
  placement?: MenuSearchPlacement
  collapsed?: boolean
  onClick?: () => void
}

function MenuSearch({
  placement = MenuSearchPlacement.HEADER,
  collapsed = false,
  onClick,
}: MenuSearchProps) {
  const { t: translate } = useTranslation()
  const isSider = placement === MenuSearchPlacement.SIDER
  const isCollapsedSider = isSider && collapsed

  if (isCollapsedSider) {
    return (
      <Tooltip placement="right" title={translate('search.tooltip')}>
        <button
          type="button"
          aria-label={translate('search.openAriaLabel')}
          onClick={onClick}
          className="mx-auto flex size-10 cursor-pointer items-center justify-center rounded-lg border border-default bg-surface-subtle text-base text-foreground-subtle outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <SearchOutlined />
        </button>
      </Tooltip>
    )
  }

  return (
    <button
      type="button"
      aria-label={translate('search.openAriaLabel')}
      onClick={onClick}
      className={cn(
        'flex h-10 cursor-pointer items-center gap-2.5 rounded-lg border border-default bg-surface-subtle text-left leading-normal text-foreground-subtle outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
        isSider ? 'w-full px-3' : 'w-64 px-3.5 lg:w-80 xl:w-96',
      )}
    >
      <SearchOutlined className="shrink-0 text-base" />
      <span className="truncate text-sm font-medium">{translate('search.placeholder')}</span>
    </button>
  )
}

export default MenuSearch
