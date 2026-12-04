import type {
  LayoutMode,
  LayoutSettings,
  NavThemeMode,
} from '../types/layout-settings.type.ts'

export const LAYOUT_SETTINGS_STORAGE_KEY = 'react-project-base:layout-settings'

export const DEFAULT_PRIMARY_COLOR = '#1677ff'

export const DEFAULT_LAYOUT_SETTINGS: LayoutSettings = {
  layoutMode: 'mix',
  navTheme: 'light',
  colorPrimary: DEFAULT_PRIMARY_COLOR,
}

export interface ColorPresetOption {
  label: string
  value: string
}

export const PRIMARY_COLOR_PRESETS: ColorPresetOption[] = [
  { label: 'Xanh dương', value: '#1677ff' },
  { label: 'Chàm', value: '#4f46e5' },
  { label: 'Tím', value: '#722ed1' },
  { label: 'Xanh ngọc', value: '#13c2c2' },
  { label: 'Xanh lá', value: '#10b981' },
  { label: 'Cam', value: '#fa8c16' },
  { label: 'Đỏ', value: '#f5222d' },
  { label: 'Hồng', value: '#eb2f96' },
]

export interface LayoutModeOption {
  value: LayoutMode
  label: string
  description: string
}

export const LAYOUT_MODE_OPTIONS: LayoutModeOption[] = [
  {
    value: 'mix',
    label: 'Kết hợp (Mix)',
    description: 'Header phía trên kết hợp menu dọc bên trái',
  },
  {
    value: 'side',
    label: 'Thanh bên (Side)',
    description: 'Menu dọc xuyên suốt từ trên xuống bên trái',
  },
  {
    value: 'top',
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
    value: 'light',
    label: 'Giao diện Sáng',
    description: 'Nền sáng rõ nét, phù hợp môi trường ban ngày',
  },
  {
    value: 'realDark',
    label: 'Giao diện Tối',
    description: 'Nền tối dịu mắt, giảm chói khi làm việc lâu',
  },
]

export const LAYOUT_SETTINGS_RESET_MESSAGE = 'Đã khôi phục cấu hình giao diện mặc định.'
