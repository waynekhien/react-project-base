import { StyleProvider } from '@ant-design/cssinjs'
import { IconProvider } from '@ant-design/icons'
import { App as AntdApp, ConfigProvider } from 'antd'
import type { AppProps, ConfigProviderProps } from 'antd'
import enUS from 'antd/locale/en_US'
import viVN from 'antd/locale/vi_VN'
import { useEffect, useMemo } from 'react'
import type { PropsWithChildren } from 'react'
import { AppLocale } from '../constants/i18n.constant.ts'
import {
  TOAST_MESSAGE_OFFSET_TOP,
  TOAST_MESSAGE_PLACEMENT_CLASSES,
} from '../constants/layout-settings.constant.ts'
import { THEME_CSS_VARIABLES, createAntdTheme } from '../constants/theme.constant.ts'
import { useResolvedNavTheme } from '../hooks/theme/use-resolved-nav-theme.ts'
import { syncDocumentFavicon } from '../lib/favicon.ts'
import { useAppSelector } from '../store/hooks.ts'
import { NavThemeMode } from '../types/layout-settings.type.ts'

const ICON_PROVIDER_VALUE = { layer: 'antd' }

const ANTD_LOCALES: Record<AppLocale, NonNullable<ConfigProviderProps['locale']>> = {
  [AppLocale.EN]: enUS,
  [AppLocale.VI]: viVN,
}

function AntdProvider({ children }: PropsWithChildren) {
  const colorPrimary = useAppSelector((state) => state.layoutSettings.colorPrimary)
  const toastPlacement = useAppSelector((state) => state.layoutSettings.toastPlacement)
  const locale = useAppSelector((state) => state.layoutSettings.locale)
  const resolvedNavTheme = useResolvedNavTheme()
  const isDarkMode = resolvedNavTheme === NavThemeMode.REAL_DARK

  const antdTheme = useMemo(
    () => createAntdTheme(colorPrimary, resolvedNavTheme),
    [colorPrimary, resolvedNavTheme],
  )

  const antdNotificationConfig = useMemo<NonNullable<AppProps['notification']>>(
    () => ({
      placement: toastPlacement,
    }),
    [toastPlacement],
  )

  const antdMessageConfig = useMemo<NonNullable<AppProps['message']>>(
    () => ({
      top: TOAST_MESSAGE_OFFSET_TOP,
      classNames: {
        list: TOAST_MESSAGE_PLACEMENT_CLASSES[toastPlacement],
      },
    }),
    [toastPlacement],
  )

  useEffect(() => {
    const rootElement = document.documentElement
    rootElement.classList.toggle('dark', isDarkMode)
    rootElement.style.colorScheme = isDarkMode ? 'dark' : 'light'
    rootElement.style.setProperty(THEME_CSS_VARIABLES.PRIMARY, colorPrimary)
    syncDocumentFavicon(colorPrimary)
  }, [isDarkMode, colorPrimary])

  return (
    <StyleProvider layer>
      <IconProvider value={ICON_PROVIDER_VALUE}>
        <ConfigProvider theme={antdTheme} locale={ANTD_LOCALES[locale]}>
          <AntdApp notification={antdNotificationConfig} message={antdMessageConfig}>
            {children}
          </AntdApp>
        </ConfigProvider>
      </IconProvider>
    </StyleProvider>
  )
}

export default AntdProvider
