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

export const ToastPlacement = {
  TOP_LEFT: 'topLeft',
  TOP: 'top',
  TOP_RIGHT: 'topRight',
  BOTTOM_LEFT: 'bottomLeft',
  BOTTOM: 'bottom',
  BOTTOM_RIGHT: 'bottomRight',
} as const

export type ToastPlacement = (typeof ToastPlacement)[keyof typeof ToastPlacement]

export interface LayoutSettings {
  layoutMode: LayoutMode
  navTheme: NavThemeMode
  colorPrimary: string
  toastPlacement: ToastPlacement
}
