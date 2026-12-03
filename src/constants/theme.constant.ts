import type { ThemeConfig } from 'antd'

export const APP_FONT_FAMILY = '"Montserrat", ui-sans-serif, system-ui, sans-serif'

export const THEME_COLORS = {
  PRIMARY: '#1677ff',
  PRIMARY_BG: '#e6f4ff',
  TEXT_BASE: '#0f172a',
  TEXT_HEADING: '#030712',
  TEXT_PRIMARY: '#111827',
  TEXT_SECONDARY: '#334155',
  TEXT_TERTIARY: '#475569',
  TEXT_QUATERNARY: '#64748b',
  MENU_TEXT: '#1e293b',
  MENU_HOVER_BG: '#f1f5f9',
  SURFACE_WHITE: '#ffffff',
} as const

export const ANTD_THEME: ThemeConfig = {
  token: {
    fontFamily: APP_FONT_FAMILY,
    colorPrimary: THEME_COLORS.PRIMARY,
    colorTextBase: THEME_COLORS.TEXT_BASE,
    colorText: THEME_COLORS.TEXT_PRIMARY,
    colorTextHeading: THEME_COLORS.TEXT_HEADING,
    colorTextSecondary: THEME_COLORS.TEXT_SECONDARY,
    colorTextTertiary: THEME_COLORS.TEXT_TERTIARY,
    colorTextQuaternary: THEME_COLORS.TEXT_QUATERNARY,
    colorTextDescription: THEME_COLORS.TEXT_TERTIARY,
    fontWeightStrong: 700,
  },
  components: {
    Menu: {
      itemColor: THEME_COLORS.MENU_TEXT,
      itemHoverColor: THEME_COLORS.TEXT_BASE,
      itemHoverBg: THEME_COLORS.MENU_HOVER_BG,
      itemSelectedColor: THEME_COLORS.PRIMARY,
      itemSelectedBg: THEME_COLORS.PRIMARY_BG,
    },
  },
}
