import type { CSSProperties } from 'react'
import { useId } from 'react'
import {
  BRAND_LOGO_SHADE_CONFIG,
  BRAND_LOGO_SVG,
} from '../../constants/brand-logo.constant.ts'
import { THEME_CSS_VARIABLES } from '../../constants/theme.constant.ts'
import { cn } from '../../lib/cn.ts'

interface BrandLogoProps {
  className?: string
  ariaLabel?: string
}

const PRIMARY_COLOR_VAR = `var(${THEME_CSS_VARIABLES.PRIMARY})`
const PRIMARY_FOREGROUND_VAR = `var(${THEME_CSS_VARIABLES.PRIMARY_FOREGROUND})`

const BASE_FILL_STYLE: CSSProperties = {
  fill: PRIMARY_COLOR_VAR,
}

const LIGHT_STOP_STYLE: CSSProperties = {
  stopColor: `color-mix(in srgb, ${PRIMARY_COLOR_VAR} ${BRAND_LOGO_SHADE_CONFIG.LIGHT_PERCENT}, ${BRAND_LOGO_SHADE_CONFIG.WHITE_HEX})`,
}

const PRIMARY_STOP_STYLE: CSSProperties = {
  stopColor: PRIMARY_COLOR_VAR,
}

const DEEP_STOP_STYLE: CSSProperties = {
  stopColor: `color-mix(in srgb, ${PRIMARY_COLOR_VAR} ${BRAND_LOGO_SHADE_CONFIG.DEEP_PERCENT}, ${BRAND_LOGO_SHADE_CONFIG.BLACK_HEX})`,
}

const CHECKMARK_STROKE_STYLE: CSSProperties = {
  stroke: PRIMARY_FOREGROUND_VAR,
}

function BrandLogo({ className, ariaLabel }: BrandLogoProps) {
  const uniqueId = useId()
  const leftGradientId = `${uniqueId}-shield-left`
  const rightGradientId = `${uniqueId}-shield-right`

  return (
    <svg
      viewBox={BRAND_LOGO_SVG.VIEW_BOX}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      className={cn('size-8 shrink-0', className)}
    >
      <defs>
        <linearGradient
          id={leftGradientId}
          x1="6"
          y1="4"
          x2="18"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" style={LIGHT_STOP_STYLE} />
          <stop offset="100%" style={PRIMARY_STOP_STYLE} />
        </linearGradient>
        <linearGradient
          id={rightGradientId}
          x1="18"
          y1="4"
          x2="30"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" style={PRIMARY_STOP_STYLE} />
          <stop offset="100%" style={DEEP_STOP_STYLE} />
        </linearGradient>
      </defs>
      <path d={BRAND_LOGO_SVG.SHIELD_BASE_PATH} style={BASE_FILL_STYLE} />
      <path d={BRAND_LOGO_SVG.SHIELD_LEFT_PATH} fill={`url(#${leftGradientId})`} />
      <path d={BRAND_LOGO_SVG.SHIELD_RIGHT_PATH} fill={`url(#${rightGradientId})`} />
      <path
        d={BRAND_LOGO_SVG.CHECKMARK_PATH}
        style={CHECKMARK_STROKE_STYLE}
        strokeWidth={BRAND_LOGO_SVG.CHECKMARK_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default BrandLogo
