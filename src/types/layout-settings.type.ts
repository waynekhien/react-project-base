import type { AppLocale } from '../constants/i18n.constant.ts'

export const LayoutMode = {
  MIX: 'mix',
  SIDE: 'side',
} as const

export type LayoutMode = (typeof LayoutMode)[keyof typeof LayoutMode]

export const NavThemeMode = {
  LIGHT: 'light',
  REAL_DARK: 'realDark',
  SYSTEM: 'system',
} as const

export type NavThemeMode = (typeof NavThemeMode)[keyof typeof NavThemeMode]

export type ResolvedNavTheme = typeof NavThemeMode.LIGHT | typeof NavThemeMode.REAL_DARK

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
  locale: AppLocale
}
