import { StyleProvider } from '@ant-design/cssinjs'
import { IconProvider } from '@ant-design/icons'
import { App as AntdApp, ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import type { PropsWithChildren } from 'react'
import { ANTD_THEME } from '../constants/theme.constant.ts'

const ICON_PROVIDER_VALUE = { layer: 'antd' }

function AntdProvider({ children }: PropsWithChildren) {
  return (
    <StyleProvider layer>
      <IconProvider value={ICON_PROVIDER_VALUE}>
        <ConfigProvider theme={ANTD_THEME} locale={viVN}>
          <AntdApp>{children}</AntdApp>
        </ConfigProvider>
      </IconProvider>
    </StyleProvider>
  )
}

export default AntdProvider
