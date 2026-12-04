import { HomeOutlined, SettingOutlined } from '@ant-design/icons'
import type { ProLayoutProps } from '@ant-design/pro-components'
import { createElement } from 'react'
import type { LayoutSettings } from '../types/layout-settings.type.ts'
import { ENV } from './env.constant.ts'
import { ROUTES } from './routes.constant.ts'
import { getSelectedMenuBgColor, getThemeColorPalette } from './theme.constant.ts'

export const LAYOUT_CONFIG = {
  TITLE: ENV.APP_NAME,
  LOGO: '/favicon.svg',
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

export function createLayoutToken(
  settings: LayoutSettings,
): NonNullable<ProLayoutProps['token']> {
  const palette = getThemeColorPalette(settings.navTheme)
  const selectedMenuBg = getSelectedMenuBgColor(settings.colorPrimary, settings.navTheme)

  return {
    bgLayout: palette.LAYOUT_BG,
    header: {
      colorBgHeader: palette.HEADER_BG,
      colorBgScrollHeader: palette.SURFACE_BG,
      colorHeaderTitle: palette.TEXT_HEADING,
      colorTextMenu: palette.MENU_TEXT,
      colorTextMenuActive: palette.MENU_HOVER_TEXT,
      colorTextMenuSelected: settings.colorPrimary,
      colorBgMenuItemHover: palette.MENU_HOVER_BG,
      colorBgMenuItemSelected: selectedMenuBg,
    },
    sider: {
      colorMenuBackground: palette.SURFACE_BG,
      colorMenuItemDivider: palette.BORDER_SPLIT,
      colorTextMenu: palette.MENU_TEXT,
      colorTextMenuSecondary: palette.TEXT_SECONDARY,
      colorTextMenuTitle: palette.TEXT_HEADING,
      colorTextMenuActive: palette.MENU_HOVER_TEXT,
      colorTextMenuItemHover: palette.MENU_HOVER_TEXT,
      colorBgMenuItemHover: palette.MENU_HOVER_BG,
      colorTextMenuSelected: settings.colorPrimary,
      colorBgMenuItemSelected: selectedMenuBg,
      colorTextSubMenuSelected: settings.colorPrimary,
      colorTextCollapsedButton: palette.TEXT_SECONDARY,
      colorTextCollapsedButtonHover: palette.MENU_HOVER_TEXT,
    },
  }
}
