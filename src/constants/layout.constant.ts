import { CompassOutlined, HomeOutlined } from '@ant-design/icons'
import type { ProLayoutProps } from '@ant-design/pro-components'
import { createElement } from 'react'
import { ROUTES } from './routes.constant.ts'

export const LAYOUT_CONFIG = {
  TITLE: 'React Project Base',
  LAYOUT_MODE: 'mix',
  NAV_THEME: 'light',
  SIDER_WIDTH: 240,
  FIXED_HEADER: true,
  FIX_SIDERBAR: true,
  COPYRIGHT: 'React Project Base',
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
      path: ROUTES.TEST_ROUTER,
      name: 'Test Router',
      icon: createElement(CompassOutlined),
    },
  ],
}
