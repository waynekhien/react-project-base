export type LayoutMode = 'mix' | 'side' | 'top'

export type NavThemeMode = 'light' | 'realDark'

export interface LayoutSettings {
  layoutMode: LayoutMode
  navTheme: NavThemeMode
  colorPrimary: string
}
