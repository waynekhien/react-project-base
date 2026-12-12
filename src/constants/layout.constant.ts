import { HomeFilled, SettingFilled } from '@ant-design/icons'
import type { ProLayoutProps } from '@ant-design/pro-components'
import { createElement } from 'react'
import type { ResolvedNavTheme } from '../types/layout-settings.type.ts'
import { AUTH_SESSION_COPY } from './auth.constant.ts'
import { ENV } from './env.constant.ts'
import { ROUTES, ROUTE_TITLES } from './routes.constant.ts'
import { getSelectedMenuBgColor, getThemeColorPalette } from './theme.constant.ts'

export const LAYOUT_CONFIG = {
  TITLE: ENV.APP_NAME,
  HEADER_HEIGHT: 64,
  SIDER_WIDTH: 280,
  FIXED_HEADER: true,
  FIX_SIDERBAR: true,
} as const

export const MenuUserInfoPlacement = {
  HEADER: 'header',
  SIDER: 'sider',
} as const

export type MenuUserInfoPlacement =
  (typeof MenuUserInfoPlacement)[keyof typeof MenuUserInfoPlacement]

export const MENU_USER_INFO_ACTION_KEYS = {
  PROFILE_SUMMARY: 'profile-summary',
  PROFILE: 'profile',
  LOGOUT: 'logout',
} as const

export const MENU_USER_INFO_COPY = {
  TOOLTIP_TITLE: 'Tài khoản',
  TRIGGER_ARIA_LABEL: 'Mở menu tài khoản',
  PROFILE_LABEL: ROUTE_TITLES.ACCOUNT,
  LOGOUT_LABEL: AUTH_SESSION_COPY.LOGOUT_BUTTON,
} as const

export const MenuSearchPlacement = {
  HEADER: 'header',
  SIDER: 'sider',
} as const

export type MenuSearchPlacement =
  (typeof MenuSearchPlacement)[keyof typeof MenuSearchPlacement]

export const MENU_SEARCH_COPY = {
  PLACEHOLDER: 'Tìm kiếm...',
  TOOLTIP_TITLE: 'Tìm kiếm',
  ARIA_LABEL: 'Mở tìm kiếm menu',
} as const

export const LAYOUT_ROUTE_CONFIG: NonNullable<ProLayoutProps['route']> = {
  path: ROUTES.HOME,
  routes: [
    {
      path: ROUTES.HOME,
      name: ROUTE_TITLES.HOME,
      icon: createElement(HomeFilled),
    },
    {
      path: ROUTES.SETTINGS,
      name: ROUTE_TITLES.SETTINGS,
      icon: createElement(SettingFilled),
    },
    {
      path: ROUTES.ACCOUNT,
      name: ROUTE_TITLES.ACCOUNT,
      hideInMenu: true,
    },
  ],
}

export function createLayoutToken(
  colorPrimary: string,
  resolvedTheme: ResolvedNavTheme,
): NonNullable<ProLayoutProps['token']> {
  const palette = getThemeColorPalette(resolvedTheme)
  const selectedMenuBg = getSelectedMenuBgColor(colorPrimary, resolvedTheme)

  return {
    bgLayout: palette.LAYOUT_BG,
    header: {
      heightLayoutHeader: LAYOUT_CONFIG.HEADER_HEIGHT,
      colorBgHeader: palette.HEADER_BG,
      colorBgScrollHeader: palette.SURFACE_BG,
      colorHeaderTitle: palette.TEXT_HEADING,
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
      colorTextMenuSelected: colorPrimary,
      colorBgMenuItemSelected: selectedMenuBg,
      colorTextSubMenuSelected: colorPrimary,
      colorTextCollapsedButton: palette.TEXT_SECONDARY,
      colorTextCollapsedButtonHover: palette.MENU_HOVER_TEXT,
    },
  }
}
