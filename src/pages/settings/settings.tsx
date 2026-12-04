import { UndoOutlined } from '@ant-design/icons'
import { PageContainer, ProCard } from '@ant-design/pro-components'
import { App, Button, Divider } from 'antd'
import { LAYOUT_SETTINGS_RESET_MESSAGE } from '../../constants/layout-settings.constant.ts'
import { ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { isDefaultLayoutSettings } from '../../lib/layout-settings-storage.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { layoutSettingsReset } from '../../store/slices/layout-settings.slice.ts'
import LayoutModeSelector from './components/layout-mode-selector.tsx'
import NavThemeSelector from './components/nav-theme-selector.tsx'
import PrimaryColorSelector from './components/primary-color-selector.tsx'
import ToastPlacementSelector from './components/toast-placement-selector.tsx'

function SettingsPage() {
  const { message } = App.useApp()
  const dispatch = useAppDispatch()
  const layoutSettings = useAppSelector((state) => state.layoutSettings)

  const isDefault = isDefaultLayoutSettings(layoutSettings)

  function handleResetSettings() {
    dispatch(layoutSettingsReset())
    message.success(LAYOUT_SETTINGS_RESET_MESSAGE)
  }

  return (
    <PageContainer
      title={ROUTE_TITLES.SETTINGS}
      extra={
        <Button
          type="primary"
          icon={<UndoOutlined />}
          disabled={isDefault}
          onClick={handleResetSettings}
        >
          Khôi phục mặc định
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-4">
        <ProCard title="Kiểu bố cục" variant="outlined" className="shadow-sm">
          <LayoutModeSelector />
        </ProCard>

        <ProCard title="Giao diện & Màu sắc" variant="outlined" className="shadow-sm">
          <NavThemeSelector />
          <Divider className="my-5" />
          <PrimaryColorSelector />
        </ProCard>

        <ProCard title="Thông báo" variant="outlined" className="shadow-sm">
          <ToastPlacementSelector />
        </ProCard>
      </div>
    </PageContainer>
  )
}

export default SettingsPage
