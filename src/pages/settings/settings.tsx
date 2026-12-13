import { UndoOutlined } from '@ant-design/icons'
import { PageContainer, ProCard } from '@ant-design/pro-components'
import { App, Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { ROUTE_TITLE_KEYS } from '../../constants/routes.constant.ts'
import { isDefaultLayoutSettings } from '../../lib/layout-settings-storage.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { layoutSettingsReset } from '../../store/slices/layout-settings.slice.ts'
import LanguageSelector from './components/language-selector.tsx'
import LayoutModeSelector from './components/layout-mode-selector.tsx'
import NavThemeSelector from './components/nav-theme-selector.tsx'
import PrimaryColorSelector from './components/primary-color-selector.tsx'
import ToastPlacementSelector from './components/toast-placement-selector.tsx'

function SettingsPage() {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.SETTINGS)
  const { message } = App.useApp()
  const dispatch = useAppDispatch()
  const layoutSettings = useAppSelector((state) => state.layoutSettings)

  const isDefault = isDefaultLayoutSettings(layoutSettings)

  function handleResetSettings(): void {
    dispatch(layoutSettingsReset())
    message.success(translate('actions.resetSuccess'))
  }

  return (
    <PageContainer
      title={translateCommon(ROUTE_TITLE_KEYS.SETTINGS)}
      extra={
        <Button
          type="primary"
          htmlType="button"
          icon={<UndoOutlined />}
          disabled={isDefault}
          onClick={handleResetSettings}
        >
          {translate('actions.resetDefaults')}
        </Button>
      }
    >
      <div className="space-y-4">
        <ProCard variant="outlined" className="bg-surface-gradient shadow-sm">
          <div>
            <h2 className="m-0 text-base font-semibold leading-6 text-heading">
              {translate('appearance.title')}
            </h2>
            <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
              {translate('appearance.subtitle')}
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

        <ProCard variant="outlined" className="bg-surface-gradient shadow-sm">
          <LanguageSelector />
        </ProCard>
      </div>
    </PageContainer>
  )
}

export default SettingsPage
