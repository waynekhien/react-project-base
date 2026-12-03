import { ProLayout } from '@ant-design/pro-components'
import type { ProLayoutProps } from '@ant-design/pro-components'
import { Suspense } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import MobileDrawerBrand from '../components/mobile-drawer-brand.tsx'
import PageLoading from '../components/page-loading.tsx'
import SidebarCollapseButton from '../components/sidebar-collapse-button.tsx'
import {
  LAYOUT_CONFIG,
  LAYOUT_ROUTE_CONFIG,
  LAYOUT_TOKEN,
} from '../constants/layout.constant.ts'
import { ROUTES } from '../constants/routes.constant.ts'
import {
  renderProLayoutBreadcrumbItem,
  renderProLayoutMenuItem,
} from '../lib/pro-layout.ts'
import { useAppDispatch, useAppSelector } from '../store/hooks.ts'
import { setSidebarCollapsed, toggleSidebar } from '../store/slices/ui.slice.ts'

const MENU_SETTINGS: ProLayoutProps['menu'] = {
  locale: false,
}

function MainLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const sidebarCollapsed = useAppSelector((state) => state.ui.sidebarCollapsed)

  return (
    <ProLayout
      className="min-h-screen"
      title={LAYOUT_CONFIG.TITLE}
      layout={LAYOUT_CONFIG.LAYOUT_MODE}
      navTheme={LAYOUT_CONFIG.NAV_THEME}
      siderWidth={LAYOUT_CONFIG.SIDER_WIDTH}
      fixedHeader={LAYOUT_CONFIG.FIXED_HEADER}
      fixSiderbar={LAYOUT_CONFIG.FIX_SIDERBAR}
      token={LAYOUT_TOKEN}
      menu={MENU_SETTINGS}
      route={LAYOUT_ROUTE_CONFIG}
      location={{ pathname: location.pathname }}
      collapsed={sidebarCollapsed}
      onCollapse={(nextCollapsed) => dispatch(setSidebarCollapsed(nextCollapsed))}
      collapsedButtonRender={false}
      headerContentRender={(headerProps) =>
        headerProps.isMobile ? null : (
          <SidebarCollapseButton
            collapsed={sidebarCollapsed}
            onToggle={() => dispatch(toggleSidebar())}
          />
        )
      }
      onMenuHeaderClick={() => navigate(ROUTES.HOME)}
      menuHeaderRender={(logo, _title, siderProps) => {
        if (!siderProps) {
          return logo
        }

        if (!siderProps.isMobile) {
          return null
        }

        return (
          <MobileDrawerBrand
            logo={logo}
            title={LAYOUT_CONFIG.TITLE}
            onNavigate={() => dispatch(setSidebarCollapsed(true))}
          />
        )
      }}
      menuItemRender={renderProLayoutMenuItem}
      itemRender={renderProLayoutBreadcrumbItem}
      footerRender={false}
    >
      <Suspense fallback={<PageLoading />}>
        <Outlet />
      </Suspense>
    </ProLayout>
  )
}

export default MainLayout
