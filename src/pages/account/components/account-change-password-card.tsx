import { LockFilled } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { Button, Form, Input } from 'antd'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  ACCOUNT_CHANGE_PASSWORD_FIELD_IDS,
  ACCOUNT_FORM_IDS,
} from '../../../constants/account.constant.ts'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { useChangePasswordForm } from '../../../hooks/account/use-change-password-form.ts'

function AccountChangePasswordCard() {
  const { t: translate } = useTranslation(I18N_NAMESPACES.ACCOUNT)
  const { control, isDirty, isSubmitting, onSubmit, onReset } = useChangePasswordForm()

  return (
    <ProCard variant="outlined" className="h-full shadow-sm">
      <div>
        <h2 className="m-0 text-base font-semibold leading-6 text-heading">
          {translate('security.changePasswordTitle')}
        </h2>
        <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
          {translate('security.changePasswordSubtitle')}
        </p>
      </div>

      <form
        id={ACCOUNT_FORM_IDS.CHANGE_PASSWORD}
        noValidate
        onSubmit={onSubmit}
        className="mt-5"
      >
        <Form component={false} layout="vertical">
          <Controller
            name="currentPassword"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={translate('security.currentPasswordLabel')}
                htmlFor={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.CURRENT_PASSWORD}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input.Password
                  {...field}
                  id={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.CURRENT_PASSWORD}
                  autoComplete="current-password"
                  prefix={<LockFilled className="text-foreground-subtle" />}
                  placeholder={translate('security.currentPasswordPlaceholder')}
                  disabled={isSubmitting}
                />
              </Form.Item>
            )}
          />

          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <Controller
              name="newPassword"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={translate('security.newPasswordLabel')}
                  htmlFor={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.NEW_PASSWORD}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Input.Password
                    {...field}
                    id={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.NEW_PASSWORD}
                    autoComplete="new-password"
                    prefix={<LockFilled className="text-foreground-subtle" />}
                    placeholder={translate('security.newPasswordPlaceholder')}
                    disabled={isSubmitting}
                  />
                </Form.Item>
              )}
            />

            <Controller
              name="confirmNewPassword"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={translate('security.confirmPasswordLabel')}
                  htmlFor={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.CONFIRM_NEW_PASSWORD}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Input.Password
                    {...field}
                    id={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.CONFIRM_NEW_PASSWORD}
                    autoComplete="new-password"
                    prefix={<LockFilled className="text-foreground-subtle" />}
                    placeholder={translate('security.confirmPasswordPlaceholder')}
                    disabled={isSubmitting}
                  />
                </Form.Item>
              )}
            />
          </div>

          <p className="mt-1 mb-5 text-xs leading-4 text-foreground-muted">
            {translate('security.passwordNotice')}
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="primary"
              htmlType="submit"
              icon={<LockFilled />}
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {translate('security.changePasswordButton')}
            </Button>
            <Button
              htmlType="button"
              disabled={!isDirty || isSubmitting}
              onClick={onReset}
            >
              {translate('actions.cancel')}
            </Button>
          </div>
        </Form>
      </form>
    </ProCard>
  )
}

export default AccountChangePasswordCard
