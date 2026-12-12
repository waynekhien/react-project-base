import { LayoutMode, NavThemeMode, ToastPlacement } from '../types/layout-settings.type.ts'
import type { LayoutSettings } from '../types/layout-settings.type.ts'
import { DEFAULT_LOCALE } from './i18n.constant.ts'

export const LAYOUT_SETTINGS_STORAGE_KEY = 'app:layout-settings'

export const PRIMARY_COLORS = {
  BLUE: '#1677ff',
  INDIGO: '#4f46e5',
  PURPLE: '#722ed1',
  CYAN: '#13c2c2',
  GREEN: '#10b981',
  ORANGE: '#fa8c16',
  RED: '#f5222d',
  PINK: '#eb2f96',
} as const

export type PrimaryColorPreset = (typeof PRIMARY_COLORS)[keyof typeof PRIMARY_COLORS]

export const DEFAULT_PRIMARY_COLOR: PrimaryColorPreset = PRIMARY_COLORS.BLUE

export const DEFAULT_TOAST_PLACEMENT: ToastPlacement = ToastPlacement.TOP_RIGHT

export const DEFAULT_LAYOUT_SETTINGS: LayoutSettings = {
  layoutMode: LayoutMode.MIX,
  navTheme: NavThemeMode.LIGHT,
  colorPrimary: DEFAULT_PRIMARY_COLOR,
  toastPlacement: DEFAULT_TOAST_PLACEMENT,
  locale: DEFAULT_LOCALE,
}

export const PrimaryColorLabelKey = {
  BLUE: 'primaryColor.presets.blue',
  INDIGO: 'primaryColor.presets.indigo',
  PURPLE: 'primaryColor.presets.purple',
  CYAN: 'primaryColor.presets.cyan',
  GREEN: 'primaryColor.presets.green',
  ORANGE: 'primaryColor.presets.orange',
  RED: 'primaryColor.presets.red',
  PINK: 'primaryColor.presets.pink',
} as const

export type PrimaryColorLabelKey =
  (typeof PrimaryColorLabelKey)[keyof typeof PrimaryColorLabelKey]

export interface ColorPresetOption {
  labelKey: PrimaryColorLabelKey
  value: PrimaryColorPreset
}

export const PRIMARY_COLOR_PRESETS: readonly ColorPresetOption[] = [
  { labelKey: PrimaryColorLabelKey.BLUE, value: PRIMARY_COLORS.BLUE },
  { labelKey: PrimaryColorLabelKey.INDIGO, value: PRIMARY_COLORS.INDIGO },
  { labelKey: PrimaryColorLabelKey.PURPLE, value: PRIMARY_COLORS.PURPLE },
  { labelKey: PrimaryColorLabelKey.CYAN, value: PRIMARY_COLORS.CYAN },
  { labelKey: PrimaryColorLabelKey.GREEN, value: PRIMARY_COLORS.GREEN },
  { labelKey: PrimaryColorLabelKey.ORANGE, value: PRIMARY_COLORS.ORANGE },
  { labelKey: PrimaryColorLabelKey.RED, value: PRIMARY_COLORS.RED },
  { labelKey: PrimaryColorLabelKey.PINK, value: PRIMARY_COLORS.PINK },
]

export const LayoutModeLabelKey = {
  MIX: 'layoutMode.options.mix.label',
  SIDE: 'layoutMode.options.side.label',
} as const

export type LayoutModeLabelKey = (typeof LayoutModeLabelKey)[keyof typeof LayoutModeLabelKey]

export const LayoutModeDescriptionKey = {
  MIX: 'layoutMode.options.mix.description',
  SIDE: 'layoutMode.options.side.description',
} as const

export type LayoutModeDescriptionKey =
  (typeof LayoutModeDescriptionKey)[keyof typeof LayoutModeDescriptionKey]

export interface LayoutModeOption {
  value: LayoutMode
  labelKey: LayoutModeLabelKey
  descriptionKey: LayoutModeDescriptionKey
}

export const LAYOUT_MODE_OPTIONS: readonly LayoutModeOption[] = [
  {
    value: LayoutMode.MIX,
    labelKey: LayoutModeLabelKey.MIX,
    descriptionKey: LayoutModeDescriptionKey.MIX,
  },
  {
    value: LayoutMode.SIDE,
    labelKey: LayoutModeLabelKey.SIDE,
    descriptionKey: LayoutModeDescriptionKey.SIDE,
  },
]

export const NavThemeLabelKey = {
  LIGHT: 'navTheme.options.light.label',
  REAL_DARK: 'navTheme.options.realDark.label',
  SYSTEM: 'navTheme.options.system.label',
} as const

export type NavThemeLabelKey = (typeof NavThemeLabelKey)[keyof typeof NavThemeLabelKey]

export const NavThemeDescriptionKey = {
  LIGHT: 'navTheme.options.light.description',
  REAL_DARK: 'navTheme.options.realDark.description',
  SYSTEM: 'navTheme.options.system.description',
} as const

export type NavThemeDescriptionKey =
  (typeof NavThemeDescriptionKey)[keyof typeof NavThemeDescriptionKey]

export interface NavThemeOption {
  value: NavThemeMode
  labelKey: NavThemeLabelKey
  descriptionKey: NavThemeDescriptionKey
}

export const NAV_THEME_OPTIONS: readonly NavThemeOption[] = [
  {
    value: NavThemeMode.LIGHT,
    labelKey: NavThemeLabelKey.LIGHT,
    descriptionKey: NavThemeDescriptionKey.LIGHT,
  },
  {
    value: NavThemeMode.REAL_DARK,
    labelKey: NavThemeLabelKey.REAL_DARK,
    descriptionKey: NavThemeDescriptionKey.REAL_DARK,
  },
  {
    value: NavThemeMode.SYSTEM,
    labelKey: NavThemeLabelKey.SYSTEM,
    descriptionKey: NavThemeDescriptionKey.SYSTEM,
  },
]

export const ToastPlacementLabelKey = {
  TOP_LEFT: 'toastPlacement.options.topLeft',
  TOP: 'toastPlacement.options.top',
  TOP_RIGHT: 'toastPlacement.options.topRight',
  BOTTOM_LEFT: 'toastPlacement.options.bottomLeft',
  BOTTOM: 'toastPlacement.options.bottom',
  BOTTOM_RIGHT: 'toastPlacement.options.bottomRight',
} as const

export type ToastPlacementLabelKey =
  (typeof ToastPlacementLabelKey)[keyof typeof ToastPlacementLabelKey]

export interface ToastPlacementOption {
  value: ToastPlacement
  labelKey: ToastPlacementLabelKey
}

export const TOAST_PLACEMENT_OPTIONS: readonly ToastPlacementOption[] = [
  { value: ToastPlacement.TOP_LEFT, labelKey: ToastPlacementLabelKey.TOP_LEFT },
  { value: ToastPlacement.TOP, labelKey: ToastPlacementLabelKey.TOP },
  { value: ToastPlacement.TOP_RIGHT, labelKey: ToastPlacementLabelKey.TOP_RIGHT },
  { value: ToastPlacement.BOTTOM_LEFT, labelKey: ToastPlacementLabelKey.BOTTOM_LEFT },
  { value: ToastPlacement.BOTTOM, labelKey: ToastPlacementLabelKey.BOTTOM },
  { value: ToastPlacement.BOTTOM_RIGHT, labelKey: ToastPlacementLabelKey.BOTTOM_RIGHT },
]

export const TOAST_MESSAGE_OFFSET_TOP = 24

export const TOAST_MESSAGE_PLACEMENT_CLASSES: Record<ToastPlacement, string> = {
  [ToastPlacement.TOP_LEFT]: 'app-toast-placement-topLeft',
  [ToastPlacement.TOP]: 'app-toast-placement-top',
  [ToastPlacement.TOP_RIGHT]: 'app-toast-placement-topRight',
  [ToastPlacement.BOTTOM_LEFT]: 'app-toast-placement-bottomLeft',
  [ToastPlacement.BOTTOM]: 'app-toast-placement-bottom',
  [ToastPlacement.BOTTOM_RIGHT]: 'app-toast-placement-bottomRight',
}

export const TOAST_PLACEMENT_PREVIEW_KEY = 'toast-placement-preview'
