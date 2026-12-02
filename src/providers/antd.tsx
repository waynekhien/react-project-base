import { StyleProvider } from '@ant-design/cssinjs'
import { IconProvider } from '@ant-design/icons'
import { App as AntdApp, ConfigProvider } from 'antd'
import type { ThemeConfig } from 'antd'
import viVN from 'antd/locale/vi_VN'
import type { PropsWithChildren } from 'react'

const APP_FONT_FAMILY = '"Montserrat", ui-sans-serif, system-ui, sans-serif'
const ICON_PROVIDER_VALUE = { layer: 'antd' }

const antdTheme: ThemeConfig = {
  token: {
    fontFamily: APP_FONT_FAMILY,
  },
}

function AntdProvider({ children }: PropsWithChildren) {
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
