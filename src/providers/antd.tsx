import { StyleProvider } from '@ant-design/cssinjs'
import { IconProvider } from '@ant-design/icons'
import { App as AntdApp, ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import { useEffect, useMemo } from 'react'
import type { PropsWithChildren } from 'react'
import { THEME_CSS_VARIABLES, createAntdTheme } from '../constants/theme.constant.ts'
import { syncDocumentFavicon } from '../lib/favicon.ts'
import { useAppSelector } from '../store/hooks.ts'
import { NavThemeMode } from '../types/layout-settings.type.ts'

const ICON_PROVIDER_VALUE = { layer: 'antd' }

function AntdProvider({ children }: PropsWithChildren) {
  const layoutSettings = useAppSelector((state) => state.layoutSettings)
  const isDarkMode = layoutSettings.navTheme === NavThemeMode.REAL_DARK

  const antdTheme = useMemo(() => createAntdTheme(layoutSettings), [layoutSettings])

  useEffect(() => {
    const rootElement = document.documentElement
    rootElement.classList.toggle('dark', isDarkMode)
    rootElement.style.colorScheme = isDarkMode ? 'dark' : 'light'
    rootElement.style.setProperty(THEME_CSS_VARIABLES.PRIMARY, layoutSettings.colorPrimary)
    syncDocumentFavicon(layoutSettings.colorPrimary)
  }, [isDarkMode, layoutSettings.colorPrimary])

  return (
    <StyleProvider layer>
      <IconProvider value={ICON_PROVIDER_VALUE}>
        <ConfigProvider theme={antdTheme} locale={viVN}>
          <AntdApp>{children}</AntdApp>
        </ConfigProvider>
      </IconProvider>
    </StyleProvider>
  )
}

export default AntdProvider
