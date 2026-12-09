import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.constant.ts'
import { cn } from '../../lib/cn.ts'

interface SidebarBrandProps {
  logo: ReactNode
  title: string
  collapsed?: boolean
  className?: string
  onNavigate?: () => void
}

function SidebarBrand({
  logo,
  title,
  collapsed = false,
  className,
  onNavigate,
}: SidebarBrandProps) {
  return (
    <Link
      to={ROUTES.HOME}
      aria-label={title}
      title={collapsed ? title : undefined}
      className={cn(
        'flex w-full items-center overflow-hidden text-heading no-underline',
        collapsed ? 'justify-center' : 'justify-start gap-2',
        className,
      )}
      onClick={onNavigate}
    >
      <span className="flex shrink-0 items-center [&_img]:h-8 [&_img]:w-8 [&_img]:object-contain [&_svg]:h-8 [&_svg]:w-8">
        {logo}
      </span>
      {!collapsed && (
        <span className="truncate text-sm font-semibold leading-6 text-heading">
          {title}
        </span>
      )}
    </Link>
  )
}

export default SidebarBrand
