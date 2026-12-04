import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import type { MouseEvent } from 'react'

interface SidebarCollapseButtonProps {
  collapsed: boolean
  onToggle: () => void
}

function SidebarCollapseButton({ collapsed, onToggle }: SidebarCollapseButtonProps) {
  const actionLabel = collapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'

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
        className="flex size-8 items-center justify-center text-base text-slate-800 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
        onClick={handleClick}
      />
    </div>
  )
}

export default SidebarCollapseButton
