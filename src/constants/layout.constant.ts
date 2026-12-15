import {
  ContactsFilled,
  HomeFilled,
  IdcardFilled,
  SafetyCertificateFilled,
  SettingFilled,
} from '@ant-design/icons'
import type { ProLayoutProps } from '@ant-design/pro-components'
import type { TFunction } from 'i18next'
import { createElement } from 'react'
import type { ReactNode } from 'react'
import { canAccessByRbac } from '../lib/rbac.ts'
import type { RbacSubject } from '../lib/rbac.ts'
import type { ResolvedNavTheme } from '../types/layout-settings.type.ts'
import { ENV } from './env.constant.ts'
import type { I18N_NAMESPACES } from './i18n.constant.ts'
import type { PermissionCode } from './rbac.constant.ts'
import { ROUTES, ROUTE_REQUIRED_PERMISSIONS, ROUTE_TITLE_KEYS } from './routes.constant.ts'
import type { RouteTitleKey } from './routes.constant.ts'
import { getSelectedMenuBgColor, getThemeColorPalette } from './theme.constant.ts'

export type CommonTranslator = TFunction<typeof I18N_NAMESPACES.COMMON>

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

export const MenuSearchPlacement = {
  HEADER: 'header',
  SIDER: 'sider',
} as const

export type MenuSearchPlacement =
  (typeof MenuSearchPlacement)[keyof typeof MenuSearchPlacement]

export const LanguageSwitcherPlacement = {
  HEADER: 'header',
  SIDER: 'sider',
  AUTH: 'auth',
} as const

export type LanguageSwitcherPlacement =
  (typeof LanguageSwitcherPlacement)[keyof typeof LanguageSwitcherPlacement]

export const ThemeSwitcherPlacement = {
  HEADER: 'header',
  SIDER: 'sider',
} as const

export type ThemeSwitcherPlacement =
  (typeof ThemeSwitcherPlacement)[keyof typeof ThemeSwitcherPlacement]

export const MenuSearchItemDescriptionKey = {
  HOME: 'search.items.home.description',
  USERS: 'search.items.users.description',
  ROLES: 'search.items.roles.description',
  SETTINGS: 'search.items.settings.description',
  ACCOUNT: 'search.items.account.description',
} as const

export type MenuSearchItemDescriptionKey =
  (typeof MenuSearchItemDescriptionKey)[keyof typeof MenuSearchItemDescriptionKey]

export const MenuSearchItemKeywordsKey = {
  HOME: 'search.items.home.keywords',
  USERS: 'search.items.users.keywords',
  ROLES: 'search.items.roles.keywords',
  SETTINGS: 'search.items.settings.keywords',
  ACCOUNT: 'search.items.account.keywords',
} as const

export type MenuSearchItemKeywordsKey =
  (typeof MenuSearchItemKeywordsKey)[keyof typeof MenuSearchItemKeywordsKey]

export interface MenuSearchItemConfig {
  path: string
  titleKey: RouteTitleKey
  descriptionKey: MenuSearchItemDescriptionKey
  keywordsKey: MenuSearchItemKeywordsKey
  icon: ReactNode
  requiredPermissions?: readonly PermissionCode[]
}

export const MENU_SEARCH_DIALOG_CONFIG = {
  WIDTH_PX: 580,
  TOP_OFFSET_PX: 72,
} as const

export const MENU_SEARCH_ITEM_CONFIGS: readonly MenuSearchItemConfig[] = [
  {
    path: ROUTES.HOME,
    titleKey: ROUTE_TITLE_KEYS.HOME,
    descriptionKey: MenuSearchItemDescriptionKey.HOME,
    keywordsKey: MenuSearchItemKeywordsKey.HOME,
    icon: createElement(HomeFilled),
  },
  {
    path: ROUTES.USERS,
    titleKey: ROUTE_TITLE_KEYS.USERS,
    descriptionKey: MenuSearchItemDescriptionKey.USERS,
    keywordsKey: MenuSearchItemKeywordsKey.USERS,
    icon: createElement(ContactsFilled),
    requiredPermissions: ROUTE_REQUIRED_PERMISSIONS.USERS,
  },
  {
    path: ROUTES.ROLES,
    titleKey: ROUTE_TITLE_KEYS.ROLES,
    descriptionKey: MenuSearchItemDescriptionKey.ROLES,
    keywordsKey: MenuSearchItemKeywordsKey.ROLES,
    icon: createElement(SafetyCertificateFilled),
    requiredPermissions: ROUTE_REQUIRED_PERMISSIONS.ROLES,
  },
  {
    path: ROUTES.SETTINGS,
    titleKey: ROUTE_TITLE_KEYS.SETTINGS,
    descriptionKey: MenuSearchItemDescriptionKey.SETTINGS,
    keywordsKey: MenuSearchItemKeywordsKey.SETTINGS,
    icon: createElement(SettingFilled),
  },
  {
    path: ROUTES.ACCOUNT,
    titleKey: ROUTE_TITLE_KEYS.ACCOUNT,
    descriptionKey: MenuSearchItemDescriptionKey.ACCOUNT,
    keywordsKey: MenuSearchItemKeywordsKey.ACCOUNT,
    icon: createElement(IdcardFilled),
  },
]

interface LayoutRouteItemConfig {
  path: string
  name: string
  icon?: ReactNode
  hideInMenu?: boolean
  requiredPermissions?: readonly PermissionCode[]
}

export function createLayoutRouteConfig(
  translate: CommonTranslator,
  subject?: RbacSubject | null,
): NonNullable<ProLayoutProps['route']> {
  const routeItems: LayoutRouteItemConfig[] = [
    {
      path: ROUTES.HOME,
      name: translate(ROUTE_TITLE_KEYS.HOME),
      icon: createElement(HomeFilled),
    },
    {
      path: ROUTES.USERS,
      name: translate(ROUTE_TITLE_KEYS.USERS),
      icon: createElement(ContactsFilled),
      requiredPermissions: ROUTE_REQUIRED_PERMISSIONS.USERS,
    },
    {
      path: ROUTES.ROLES,
      name: translate(ROUTE_TITLE_KEYS.ROLES),
      icon: createElement(SafetyCertificateFilled),
      requiredPermissions: ROUTE_REQUIRED_PERMISSIONS.ROLES,
    },
    {
      path: ROUTES.SETTINGS,
      name: translate(ROUTE_TITLE_KEYS.SETTINGS),
      icon: createElement(SettingFilled),
    },
    {
      path: ROUTES.ACCOUNT,
      name: translate(ROUTE_TITLE_KEYS.ACCOUNT),
      hideInMenu: true,
    },
  ]

  const accessibleChildren = routeItems
    .filter((item) =>
      canAccessByRbac(subject, {
        requiredPermissions: item.requiredPermissions,
      }),
    )
    .map(({ requiredPermissions: _requiredPermissions, ...routeProps }) => routeProps)

  return {
    path: ROUTES.HOME,
    children: accessibleChildren,
  }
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
