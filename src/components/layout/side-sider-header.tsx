import type { ReactNode } from 'react'
import SidebarBrand from './sidebar-brand.tsx'
import SidebarCollapseButton from './sidebar-collapse-button.tsx'

interface SideSiderHeaderProps {
  logo: ReactNode
  title: string
  collapsed: boolean
  onToggle: () => void
}

function SideSiderHeader({ logo, title, collapsed, onToggle }: SideSiderHeaderProps) {
  if (collapsed) {
    return (
      <div className="flex w-full flex-col items-center gap-2">
        <SidebarBrand logo={logo} title={title} collapsed />
        <SidebarCollapseButton collapsed onToggle={onToggle} />
      </div>
    )
  }

  return (
    <div className="flex w-full items-center justify-between gap-1.5">
      <SidebarBrand logo={logo} title={title} className="min-w-0 flex-1" />
      <SidebarCollapseButton collapsed={false} onToggle={onToggle} />
    </div>
  )
}

export default SideSiderHeader
