import { UndoOutlined } from '@ant-design/icons'
import { PageContainer, ProCard } from '@ant-design/pro-components'
import { App, Button } from 'antd'
import {
  LAYOUT_SETTINGS_RESET_MESSAGE,
  SETTINGS_PAGE_COPY,
} from '../../constants/layout-settings.constant.ts'
import { ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { isDefaultLayoutSettings } from '../../lib/layout-settings-storage.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { layoutSettingsReset } from '../../store/slices/layout-settings.slice.ts'
import LanguageSelector from './components/language-selector.tsx'
import LayoutModeSelector from './components/layout-mode-selector.tsx'
import NavThemeSelector from './components/nav-theme-selector.tsx'
import PrimaryColorSelector from './components/primary-color-selector.tsx'
import ToastPlacementSelector from './components/toast-placement-selector.tsx'

function SettingsPage() {
  const { message } = App.useApp()
  const dispatch = useAppDispatch()
  const layoutSettings = useAppSelector((state) => state.layoutSettings)

  const isDefault = isDefaultLayoutSettings(layoutSettings)

  function handleResetSettings(): void {
    dispatch(layoutSettingsReset())
    message.success(LAYOUT_SETTINGS_RESET_MESSAGE)
  }

  return (
    <PageContainer
      title={ROUTE_TITLES.SETTINGS}
      extra={
        <Button
          type="primary"
          htmlType="button"
          icon={<UndoOutlined />}
          disabled={isDefault}
          onClick={handleResetSettings}
        >
          {SETTINGS_PAGE_COPY.RESET_BUTTON}
        </Button>
      }
    >
      <div className="space-y-4">
        <ProCard variant="outlined" className="shadow-sm">
          <div>
            <h2 className="m-0 text-base font-semibold leading-6 text-heading">
              {SETTINGS_PAGE_COPY.APPEARANCE_TITLE}
            </h2>
            <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
              {SETTINGS_PAGE_COPY.APPEARANCE_SUBTITLE}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <NavThemeSelector />
            </div>

            <div className="border-t border-subtle pt-5 xl:col-span-5 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-6">
              <PrimaryColorSelector />
            </div>
          </div>
        </ProCard>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-5">
            <ProCard
              variant="outlined"
              className="flex h-full flex-col shadow-sm"
              classNames={{ body: 'flex flex-1 flex-col' }}
            >
              <LayoutModeSelector />
            </ProCard>
          </div>

          <div className="xl:col-span-7">
            <ProCard
              variant="outlined"
              className="flex h-full flex-col shadow-sm"
              classNames={{ body: 'flex flex-1 flex-col' }}
            >
              <ToastPlacementSelector />
            </ProCard>
          </div>
        </div>

        <ProCard variant="outlined" className="shadow-sm">
          <LanguageSelector />
        </ProCard>
      </div>
    </PageContainer>
  )
}

export default SettingsPage
