import { LayoutMode, NavThemeMode } from '../types/layout-settings.type.ts'
import type { LayoutSettings } from '../types/layout-settings.type.ts'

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

export const DEFAULT_LAYOUT_SETTINGS: LayoutSettings = {
  layoutMode: LayoutMode.MIX,
  navTheme: NavThemeMode.LIGHT,
  colorPrimary: DEFAULT_PRIMARY_COLOR,
}

export interface ColorPresetOption {
  label: string
  value: PrimaryColorPreset
}

export const PRIMARY_COLOR_PRESETS: ColorPresetOption[] = [
  { label: 'Xanh dương', value: PRIMARY_COLORS.BLUE },
  { label: 'Chàm', value: PRIMARY_COLORS.INDIGO },
  { label: 'Tím', value: PRIMARY_COLORS.PURPLE },
  { label: 'Xanh ngọc', value: PRIMARY_COLORS.CYAN },
  { label: 'Xanh lá', value: PRIMARY_COLORS.GREEN },
  { label: 'Cam', value: PRIMARY_COLORS.ORANGE },
  { label: 'Đỏ', value: PRIMARY_COLORS.RED },
  { label: 'Hồng', value: PRIMARY_COLORS.PINK },
]

export interface LayoutModeOption {
  value: LayoutMode
  label: string
  description: string
}

export const LAYOUT_MODE_OPTIONS: LayoutModeOption[] = [
  {
    value: LayoutMode.MIX,
    label: 'Kết hợp (Mix)',
    description: 'Header phía trên kết hợp menu dọc bên trái',
  },
  {
    value: LayoutMode.SIDE,
    label: 'Thanh bên (Side)',
    description: 'Menu dọc xuyên suốt từ trên xuống bên trái',
  },
  {
    value: LayoutMode.TOP,
    label: 'Thanh trên (Top)',
    description: 'Menu nằm ngang trên Header, mở rộng toàn trang',
  },
]

export interface NavThemeOption {
  value: NavThemeMode
  label: string
  description: string
}

export const NAV_THEME_OPTIONS: NavThemeOption[] = [
  {
    value: NavThemeMode.LIGHT,
    label: 'Giao diện Sáng',
    description: 'Nền sáng rõ nét, phù hợp môi trường ban ngày',
  },
  {
    value: NavThemeMode.REAL_DARK,
    label: 'Giao diện Tối',
    description: 'Nền tối dịu mắt, giảm chói khi làm việc lâu',
  },
]

export const LAYOUT_SETTINGS_RESET_MESSAGE = 'Đã khôi phục cấu hình giao diện mặc định.'
