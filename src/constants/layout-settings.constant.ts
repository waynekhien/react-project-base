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
    description: 'Thanh đầu trang cùng menu dọc bên trái',
  },
  {
    value: LayoutMode.SIDE,
    label: 'Thanh bên (Side)',
    description: 'Menu dọc toàn chiều cao ở cạnh trái',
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
    label: 'Sáng',
    description: 'Nền sáng rõ nét cho ban ngày',
  },
  {
    value: NavThemeMode.REAL_DARK,
    label: 'Tối',
    description: 'Nền tối dịu mắt khi làm việc lâu',
  },
  {
    value: NavThemeMode.SYSTEM,
    label: 'Hệ thống',
    description: 'Tự động theo cài đặt thiết bị',
  },
]

export interface ToastPlacementOption {
  value: ToastPlacement
  label: string
}

export const TOAST_PLACEMENT_OPTIONS: ToastPlacementOption[] = [
  { value: ToastPlacement.TOP_LEFT, label: 'Trên trái' },
  { value: ToastPlacement.TOP, label: 'Trên giữa' },
  { value: ToastPlacement.TOP_RIGHT, label: 'Trên phải' },
  { value: ToastPlacement.BOTTOM_LEFT, label: 'Dưới trái' },
  { value: ToastPlacement.BOTTOM, label: 'Dưới giữa' },
  { value: ToastPlacement.BOTTOM_RIGHT, label: 'Dưới phải' },
]

export const SETTINGS_PAGE_COPY = {
  RESET_BUTTON: 'Khôi phục mặc định',
  APPEARANCE_TITLE: 'Giao diện & Màu sắc',
  APPEARANCE_SUBTITLE: 'Tùy chỉnh chủ đề sáng tối và màu nhấn cho toàn bộ ứng dụng.',
  NAV_THEME_TITLE: 'Chế độ hiển thị',
  NAV_THEME_SUBTITLE: 'Chuyển đổi giữa nền sáng, nền tối hoặc đồng bộ theo thiết bị.',
  PRIMARY_COLOR_TITLE: 'Màu chủ đạo',
  PRIMARY_COLOR_SUBTITLE: 'Áp dụng cho nút bấm, liên kết và mục đang chọn.',
  PRIMARY_COLOR_ACTIVE_LABEL: 'Màu đang dùng',
  PRIMARY_COLOR_CUSTOM_LABEL: 'Tùy chỉnh',
  PRIMARY_COLOR_ARIA_PREFIX: 'Chọn màu chủ đạo',
  LAYOUT_MODE_TITLE: 'Kiểu bố cục',
  LAYOUT_MODE_SUBTITLE: 'Chọn cấu trúc thanh điều hướng phù hợp với thói quen làm việc.',
  LAYOUT_MODE_DESKTOP_BADGE: 'Áp dụng màn hình lớn',
  TOAST_PLACEMENT_TITLE: 'Vị trí thông báo',
  TOAST_PLACEMENT_SUBTITLE: 'Chọn góc màn hình hiển thị các thông báo nhanh trên toàn ứng dụng.',
  TOAST_PLACEMENT_PREVIEW_BUTTON: 'Xem thử',
  TOAST_PLACEMENT_PREVIEW_PREFIX: 'Thông báo hiển thị ở vị trí:',
} as const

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

export const LAYOUT_SETTINGS_RESET_MESSAGE = 'Đã khôi phục cấu hình giao diện mặc định.'
