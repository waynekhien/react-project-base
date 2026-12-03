import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../constants/routes.constant.ts'

interface MobileDrawerBrandProps {
  logo: ReactNode
  title: string
  onNavigate: () => void
}

function MobileDrawerBrand({ logo, title, onNavigate }: MobileDrawerBrandProps) {
  return (
    <Link
      to={ROUTES.HOME}
      className="flex w-full items-center justify-start gap-2.5 overflow-hidden text-slate-950 no-underline"
      onClick={onNavigate}
    >
      <span className="flex shrink-0 items-center [&_img]:h-7 [&_img]:w-7 [&_svg]:h-7 [&_svg]:w-7">
        {logo}
      </span>
      <span className="truncate text-base font-semibold leading-6 text-slate-950">{title}</span>
    </Link>
  )
}

export default MobileDrawerBrand
