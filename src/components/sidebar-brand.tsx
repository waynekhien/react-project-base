import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../constants/routes.constant.ts'
import { cn } from '../lib/cn.ts'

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
        'flex w-full items-center overflow-hidden text-slate-950 no-underline dark:text-slate-100',
        collapsed ? 'justify-center' : 'justify-start gap-2',
        className,
      )}
      onClick={onNavigate}
    >
      <span className="flex shrink-0 items-center [&_img]:h-6 [&_img]:w-6 [&_img]:object-contain [&_svg]:h-6 [&_svg]:w-6">
        {logo}
      </span>
      {!collapsed && (
        <span className="truncate text-sm font-semibold leading-6 text-slate-950 dark:text-slate-100">
          {title}
        </span>
      )}
    </Link>
  )
}

export default SidebarBrand
