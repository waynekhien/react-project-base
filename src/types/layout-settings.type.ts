export const LayoutMode = {
  MIX: 'mix',
  SIDE: 'side',
  TOP: 'top',
} as const

export type LayoutMode = (typeof LayoutMode)[keyof typeof LayoutMode]

export const NavThemeMode = {
  LIGHT: 'light',
  REAL_DARK: 'realDark',
} as const

export type NavThemeMode = (typeof NavThemeMode)[keyof typeof NavThemeMode]

export interface LayoutSettings {
  layoutMode: LayoutMode
  navTheme: NavThemeMode
  colorPrimary: string
}
