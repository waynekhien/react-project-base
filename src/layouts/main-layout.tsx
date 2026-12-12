import { ProLayout } from '@ant-design/pro-components'
import type { ProLayoutProps } from '@ant-design/pro-components'
import { Suspense, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/common/brand-logo.tsx'
import PageLoading from '../components/feedback/page-loading.tsx'
import LanguageSwitcher from '../components/layout/language-switcher.tsx'
import MenuSearchDialog from '../components/layout/menu-search-dialog.tsx'
import MenuSearch from '../components/layout/menu-search.tsx'
import MenuUserInfo from '../components/layout/menu-user-info.tsx'
import SideSiderHeader from '../components/layout/side-sider-header.tsx'
import SidebarBrand from '../components/layout/sidebar-brand.tsx'
import SidebarCollapseButton from '../components/layout/sidebar-collapse-button.tsx'
import {
  LAYOUT_CONFIG,
  LanguageSwitcherPlacement,
  MenuSearchPlacement,
  MenuUserInfoPlacement,
  createLayoutRouteConfig,
  createLayoutToken,
} from '../constants/layout.constant.ts'
import { ROUTES } from '../constants/routes.constant.ts'
import { useResolvedNavTheme } from '../hooks/theme/use-resolved-nav-theme.ts'
import {
  renderProLayoutBreadcrumbItem,
  renderProLayoutMenuItem,
} from '../lib/pro-layout.ts'
import { useAppDispatch, useAppSelector } from '../store/hooks.ts'
import { setSidebarCollapsed, toggleSidebar } from '../store/slices/ui.slice.ts'
import { LayoutMode } from '../types/layout-settings.type.ts'

const MENU_SETTINGS: ProLayoutProps['menu'] = {
  locale: false,
}

function MainLayout() {
  const { t: translate } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const sidebarCollapsed = useAppSelector((state) => state.ui.sidebarCollapsed)
  const layoutMode = useAppSelector((state) => state.layoutSettings.layoutMode)
  const colorPrimary = useAppSelector((state) => state.layoutSettings.colorPrimary)
  const resolvedNavTheme = useResolvedNavTheme()
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false)

  const layoutToken = useMemo(
    () => createLayoutToken(colorPrimary, resolvedNavTheme),
    [colorPrimary, resolvedNavTheme],
  )
  const layoutRouteConfig = useMemo(() => createLayoutRouteConfig(translate), [translate])

  return (
    <ProLayout
      className="min-h-screen"
      logo={<BrandLogo />}
      title={LAYOUT_CONFIG.TITLE}
      layout={layoutMode}
      navTheme={resolvedNavTheme}
      colorPrimary={colorPrimary}
      siderWidth={LAYOUT_CONFIG.SIDER_WIDTH}
      fixedHeader={LAYOUT_CONFIG.FIXED_HEADER}
      fixSiderbar={LAYOUT_CONFIG.FIX_SIDERBAR}
      token={layoutToken}
      menu={MENU_SETTINGS}
      route={layoutRouteConfig}
      location={{ pathname: location.pathname }}
      collapsed={sidebarCollapsed}
      onCollapse={(nextCollapsed) => dispatch(setSidebarCollapsed(nextCollapsed))}
      collapsedButtonRender={false}
      avatarProps={{
        render: (_avatarProps, _defaultDom, containerProps) => {
          const isDesktopSide = layoutMode === LayoutMode.SIDE && !containerProps.isMobile
          const isSiderCollapsed = isDesktopSide && Boolean(containerProps.collapsed)

          if (isDesktopSide) {
            return (
              <div className="flex w-full flex-col gap-1.5">
                <LanguageSwitcher
                  placement={LanguageSwitcherPlacement.SIDER}
                  collapsed={isSiderCollapsed}
                />
                <MenuUserInfo
                  placement={MenuUserInfoPlacement.SIDER}
                  collapsed={isSiderCollapsed}
                />
              </div>
            )
          }

          return (
            <div className="flex items-center gap-1.5">
              <LanguageSwitcher placement={LanguageSwitcherPlacement.HEADER} />
              <MenuUserInfo placement={MenuUserInfoPlacement.HEADER} />
            </div>
          )
        },
      }}
      headerContentRender={(headerProps) => {
        if (headerProps.isMobile) {
          return null
        }

        return (
          <div className="flex h-full items-center gap-3">
            <SidebarCollapseButton
              collapsed={sidebarCollapsed}
              onToggle={() => dispatch(toggleSidebar())}
            />
            <MenuSearch
              placement={MenuSearchPlacement.HEADER}
              onClick={() => setIsSearchDialogOpen(true)}
            />
          </div>
        )
      }}
      menuExtraRender={(siderProps) => {
        if (siderProps.isMobile || layoutMode !== LayoutMode.SIDE) {
          return null
        }

        return (
          <MenuSearch
            placement={MenuSearchPlacement.SIDER}
            collapsed={Boolean(siderProps.collapsed)}
            onClick={() => setIsSearchDialogOpen(true)}
          />
        )
      }}
      onMenuHeaderClick={() => navigate(ROUTES.HOME)}
      menuHeaderRender={(logo, _title, siderProps) => {
        if (!siderProps) {
          return (
            <SidebarBrand
              logo={<BrandLogo />}
              title={LAYOUT_CONFIG.TITLE}
              className="w-auto min-w-0"
            />
          )
        }

        if (siderProps.isMobile) {
          return (
            <SidebarBrand
              logo={logo}
              title={LAYOUT_CONFIG.TITLE}
              onNavigate={() => dispatch(setSidebarCollapsed(true))}
            />
          )
        }

        if (layoutMode === LayoutMode.SIDE) {
          return (
            <SideSiderHeader
              logo={logo}
              title={LAYOUT_CONFIG.TITLE}
              collapsed={Boolean(siderProps.collapsed)}
              onToggle={() => dispatch(toggleSidebar())}
            />
          )
        }

        return null
      }}
      menuItemRender={renderProLayoutMenuItem}
      itemRender={renderProLayoutBreadcrumbItem}
      footerRender={false}
    >
      <Suspense fallback={<PageLoading />}>
        <Outlet />
      </Suspense>

      <MenuSearchDialog
        open={isSearchDialogOpen}
        onClose={() => setIsSearchDialogOpen(false)}
      />
    </ProLayout>
  )
}

export default MainLayout
