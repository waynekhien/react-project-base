import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import type { MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'

interface SidebarCollapseButtonProps {
  collapsed: boolean
  onToggle: () => void
}

function SidebarCollapseButton({ collapsed, onToggle }: SidebarCollapseButtonProps) {
  const { t: translate } = useTranslation()
  const actionLabel = collapsed ? translate('sidebar.expand') : translate('sidebar.collapse')

  function handleClick(event: MouseEvent<HTMLElement>) {
    event.stopPropagation()
    onToggle()
  }

  return (
    <div className="flex shrink-0 items-center">
      <Button
        type="text"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        aria-label={actionLabel}
        title={actionLabel}
        className="flex size-8 items-center justify-center text-base text-nav-foreground hover:bg-surface-hover hover:text-heading"
        onClick={handleClick}
      />
    </div>
  )
}

export default SidebarCollapseButton
