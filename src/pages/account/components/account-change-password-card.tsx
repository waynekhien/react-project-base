import { LockFilled } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Form, Input } from 'antd'
import { Controller, useForm } from 'react-hook-form'
import {
  ACCOUNT_CHANGE_PASSWORD_FIELD_IDS,
  ACCOUNT_FORM_IDS,
  ACCOUNT_PAGE_COPY,
  ACCOUNT_SECURITY_COPY,
} from '../../../constants/account.constant.ts'
import { changePasswordSchema } from '../../../schemas/auth.schema.ts'
import type { ChangePasswordFormValues } from '../../../schemas/auth.schema.ts'

const DEFAULT_CHANGE_PASSWORD_VALUES: ChangePasswordFormValues = {
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: '',
}

interface AccountChangePasswordCardProps {
  onSubmitValid: () => void
}

function AccountChangePasswordCard({ onSubmitValid }: AccountChangePasswordCardProps) {
  const { control, handleSubmit, reset, formState } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: DEFAULT_CHANGE_PASSWORD_VALUES,
  })
  const { isDirty, isSubmitting } = formState

  function handleChangePasswordSubmit(): void {
    onSubmitValid()
  }

  return (
    <ProCard variant="outlined" className="h-full shadow-sm">
      <div>
        <h2 className="m-0 text-base font-semibold leading-6 text-heading">
          {ACCOUNT_SECURITY_COPY.CHANGE_PASSWORD_TITLE}
        </h2>
        <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
          {ACCOUNT_SECURITY_COPY.CHANGE_PASSWORD_SUBTITLE}
        </p>
      </div>

      <form
        id={ACCOUNT_FORM_IDS.CHANGE_PASSWORD}
        noValidate
        onSubmit={handleSubmit(handleChangePasswordSubmit)}
        className="mt-5"
      >
        <Form component={false} layout="vertical">
          <Controller
            name="currentPassword"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={ACCOUNT_SECURITY_COPY.CURRENT_PASSWORD_LABEL}
                htmlFor={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.CURRENT_PASSWORD}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input.Password
                  {...field}
                  id={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.CURRENT_PASSWORD}
                  autoComplete="current-password"
                  prefix={<LockFilled className="text-foreground-subtle" />}
                  placeholder={ACCOUNT_SECURITY_COPY.CURRENT_PASSWORD_PLACEHOLDER}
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
                  label={ACCOUNT_SECURITY_COPY.NEW_PASSWORD_LABEL}
                  htmlFor={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.NEW_PASSWORD}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Input.Password
                    {...field}
                    id={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.NEW_PASSWORD}
                    autoComplete="new-password"
                    prefix={<LockFilled className="text-foreground-subtle" />}
                    placeholder={ACCOUNT_SECURITY_COPY.NEW_PASSWORD_PLACEHOLDER}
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
                  label={ACCOUNT_SECURITY_COPY.CONFIRM_PASSWORD_LABEL}
                  htmlFor={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.CONFIRM_NEW_PASSWORD}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Input.Password
                    {...field}
                    id={ACCOUNT_CHANGE_PASSWORD_FIELD_IDS.CONFIRM_NEW_PASSWORD}
                    autoComplete="new-password"
                    prefix={<LockFilled className="text-foreground-subtle" />}
                    placeholder={ACCOUNT_SECURITY_COPY.CONFIRM_PASSWORD_PLACEHOLDER}
                    disabled={isSubmitting}
                  />
                </Form.Item>
              )}
            />
          </div>

          <p className="mt-1 mb-5 text-xs leading-4 text-foreground-muted">
            {ACCOUNT_SECURITY_COPY.PASSWORD_NOTICE}
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="primary"
              htmlType="submit"
              icon={<LockFilled />}
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {ACCOUNT_SECURITY_COPY.CHANGE_PASSWORD_BUTTON}
            </Button>
            <Button
              htmlType="button"
              disabled={!isDirty || isSubmitting}
              onClick={() => reset()}
            >
              {ACCOUNT_PAGE_COPY.CANCEL_BUTTON}
            </Button>
          </div>
        </Form>
      </form>
    </ProCard>
  )
}

export default AccountChangePasswordCard
