import { HomeOutlined, SettingOutlined } from '@ant-design/icons'
import type { ProLayoutProps } from '@ant-design/pro-components'
import { createElement } from 'react'
import { ROUTES } from './routes.constant.ts'
import { THEME_COLORS } from './theme.constant.ts'

export const LAYOUT_CONFIG = {
  TITLE: 'React Project Base',
  LAYOUT_MODE: 'mix',
  NAV_THEME: 'light',
  SIDER_WIDTH: 240,
  FIXED_HEADER: true,
  FIX_SIDERBAR: true,
} as const

export const LAYOUT_ROUTE_CONFIG: NonNullable<ProLayoutProps['route']> = {
  path: ROUTES.HOME,
  routes: [
    {
      path: ROUTES.HOME,
      name: 'Trang chủ',
      icon: createElement(HomeOutlined),
    },
    {
      path: ROUTES.SETTINGS,
      name: 'Cài đặt',
      icon: createElement(SettingOutlined),
    },
  ],
}

export const LAYOUT_TOKEN: NonNullable<ProLayoutProps['token']> = {
  header: {
    colorHeaderTitle: THEME_COLORS.TEXT_HEADING,
    colorTextMenu: THEME_COLORS.MENU_TEXT,
    colorTextMenuActive: THEME_COLORS.TEXT_HEADING,
    colorTextMenuSelected: THEME_COLORS.PRIMARY,
  },
  sider: {
    colorMenuBackground: THEME_COLORS.SURFACE_WHITE,
    colorTextMenu: THEME_COLORS.MENU_TEXT,
    colorTextMenuSecondary: THEME_COLORS.TEXT_SECONDARY,
    colorTextMenuTitle: THEME_COLORS.TEXT_HEADING,
    colorTextMenuActive: THEME_COLORS.TEXT_HEADING,
    colorTextMenuItemHover: THEME_COLORS.TEXT_HEADING,
    colorBgMenuItemHover: THEME_COLORS.MENU_HOVER_BG,
    colorTextMenuSelected: THEME_COLORS.PRIMARY,
    colorBgMenuItemSelected: THEME_COLORS.PRIMARY_BG,
    colorTextSubMenuSelected: THEME_COLORS.PRIMARY,
    colorTextCollapsedButton: THEME_COLORS.TEXT_SECONDARY,
    colorTextCollapsedButtonHover: THEME_COLORS.TEXT_HEADING,
  },
}
