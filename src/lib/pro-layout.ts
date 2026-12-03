import { DefaultFooter } from '@ant-design/pro-components'
import type { ProLayoutProps } from '@ant-design/pro-components'
import { createElement } from 'react'
import { Link } from 'react-router-dom'

type MenuItemRender = Exclude<NonNullable<ProLayoutProps['menuItemRender']>, false>
type BreadcrumbItemRender = NonNullable<ProLayoutProps['itemRender']>
type FooterRender = Exclude<NonNullable<ProLayoutProps['footerRender']>, false>

export const renderProLayoutMenuItem: MenuItemRender = (item, defaultDom) => {
  if (item.isUrl || !item.path) {
    return defaultDom
  }

  return createElement(Link, { to: item.path }, defaultDom)
}

export const renderProLayoutBreadcrumbItem: BreadcrumbItemRender = (route, _params, routes) => {
  const isLastItem = routes.at(-1) === route
  if (isLastItem || !route.path) {
    return createElement('span', null, route.title)
  }

  return createElement(Link, { to: route.path }, route.title)
}

export function createProLayoutFooter(copyright: string): FooterRender {
  return () => createElement(DefaultFooter, { copyright })
}
