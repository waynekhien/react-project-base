import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { Button } from 'antd'

interface SidebarCollapseButtonProps {
  collapsed: boolean
  onToggle: () => void
}

function SidebarCollapseButton({ collapsed, onToggle }: SidebarCollapseButtonProps) {
  const actionLabel = collapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'

  return (
    <div className="flex items-center">
      <Button
        type="text"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        aria-label={actionLabel}
        title={actionLabel}
        className="flex size-9 items-center justify-center text-lg text-slate-800 hover:bg-slate-100 hover:text-slate-950"
        onClick={onToggle}
      />
    </div>
  )
}

export default SidebarCollapseButton
