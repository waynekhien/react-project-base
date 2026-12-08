import { theme } from 'antd'
import type { ThemeConfig } from 'antd'
import { hexToRgba } from '../lib/color.ts'
import { NavThemeMode } from '../types/layout-settings.type.ts'
import type { ResolvedNavTheme } from '../types/layout-settings.type.ts'

export const APP_FONT_FAMILY = '"Montserrat", ui-sans-serif, system-ui, sans-serif'

const MENU_ICON_SIZE_PX = 18
const MENU_COLLAPSED_ICON_SIZE_PX = 20

export const THEME_CSS_VARIABLES = {
  PRIMARY: '--primary',
  PRIMARY_FOREGROUND: '--primary-foreground',
} as const

export const SCROLLBAR_CLASS = {
  HIDDEN: 'scrollbar-hidden',
  HOVER: 'scrollbar-hover',
} as const

export const SELECTED_MENU_BG_ALPHA = {
  LIGHT: 0.12,
  DARK: 0.22,
} as const

// Keep palette values in sync with global semantic tokens in src/styles/tokens.css
export interface ThemeColorPalette {
  TEXT_BASE: string
  TEXT_HEADING: string
  TEXT_PRIMARY: string
  TEXT_SECONDARY: string
  TEXT_TERTIARY: string
  TEXT_QUATERNARY: string
  MENU_TEXT: string
  MENU_HOVER_TEXT: string
  MENU_HOVER_BG: string
  SURFACE_BG: string
  HEADER_BG: string
  LAYOUT_BG: string
  BORDER_SPLIT: string
}

export const LIGHT_THEME_COLORS: ThemeColorPalette = {
  TEXT_BASE: '#0f172a',
  TEXT_HEADING: '#030712',
  TEXT_PRIMARY: '#111827',
  TEXT_SECONDARY: '#334155',
  TEXT_TERTIARY: '#475569',
  TEXT_QUATERNARY: '#64748b',
  MENU_TEXT: '#1e293b',
  MENU_HOVER_TEXT: '#030712',
  MENU_HOVER_BG: '#f1f5f9',
  SURFACE_BG: '#ffffff',
  HEADER_BG: 'rgba(255, 255, 255, 0.92)',
  LAYOUT_BG: '#f8fafc',
  BORDER_SPLIT: '#e2e8f0',
}

export const DARK_THEME_COLORS: ThemeColorPalette = {
  TEXT_BASE: '#f8fafc',
  TEXT_HEADING: '#ffffff',
  TEXT_PRIMARY: '#f1f5f9',
  TEXT_SECONDARY: '#cbd5e1',
  TEXT_TERTIARY: '#94a3b8',
  TEXT_QUATERNARY: '#64748b',
  MENU_TEXT: '#e2e8f0',
  MENU_HOVER_TEXT: '#ffffff',
  MENU_HOVER_BG: '#1e293b',
  SURFACE_BG: '#111827',
  HEADER_BG: 'rgba(17, 24, 39, 0.92)',
  LAYOUT_BG: '#0b1120',
  BORDER_SPLIT: '#1f2937',
}

export function getThemeColorPalette(resolvedTheme: ResolvedNavTheme): ThemeColorPalette {
  return resolvedTheme === NavThemeMode.REAL_DARK ? DARK_THEME_COLORS : LIGHT_THEME_COLORS
}

export function getSelectedMenuBgColor(
  colorPrimary: string,
  resolvedTheme: ResolvedNavTheme,
): string {
  const alpha =
    resolvedTheme === NavThemeMode.REAL_DARK
      ? SELECTED_MENU_BG_ALPHA.DARK
      : SELECTED_MENU_BG_ALPHA.LIGHT
  return hexToRgba(colorPrimary, alpha)
}

export function createAntdTheme(
  colorPrimary: string,
  resolvedTheme: ResolvedNavTheme,
): ThemeConfig {
  const isDark = resolvedTheme === NavThemeMode.REAL_DARK
  const palette = getThemeColorPalette(resolvedTheme)
  const selectedMenuBg = getSelectedMenuBgColor(colorPrimary, resolvedTheme)

  return {
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      fontFamily: APP_FONT_FAMILY,
      colorPrimary,
      colorTextBase: palette.TEXT_BASE,
      colorText: palette.TEXT_PRIMARY,
      colorTextHeading: palette.TEXT_HEADING,
      colorTextSecondary: palette.TEXT_SECONDARY,
      colorTextTertiary: palette.TEXT_TERTIARY,
      colorTextQuaternary: palette.TEXT_QUATERNARY,
      colorTextDescription: palette.TEXT_TERTIARY,
      colorBgContainer: palette.SURFACE_BG,
      colorBgLayout: palette.LAYOUT_BG,
      fontWeightStrong: 700,
    },
    components: {
      Button: {
        fontWeight: 600,
      },
      Menu: {
        iconSize: MENU_ICON_SIZE_PX,
        collapsedIconSize: MENU_COLLAPSED_ICON_SIZE_PX,
        itemColor: palette.MENU_TEXT,
        itemHoverColor: palette.MENU_HOVER_TEXT,
        itemHoverBg: palette.MENU_HOVER_BG,
        itemSelectedColor: colorPrimary,
        itemSelectedBg: selectedMenuBg,
      },
    },
  }
}
