import { ArrowLeftOutlined, MailFilled } from '@ant-design/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Form, Input } from 'antd'
import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { Path } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AUTH_FORGOT_PASSWORD_FIELD_IDS } from '../../constants/auth.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { ROUTES, ROUTE_TITLE_KEYS } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/common/use-document-title.ts'
import { useRevalidateFormOnLocaleChange } from '../../hooks/common/use-revalidate-form-on-locale-change.ts'
import { createForgotPasswordSchema } from '../../schemas/auth.schema.ts'
import type { ForgotPasswordFormValues } from '../../schemas/auth.schema.ts'
import AuthFormHeader from './components/auth-form-header.tsx'

const DEFAULT_FORGOT_PASSWORD_VALUES: ForgotPasswordFormValues = {
  email: '',
}

const FORGOT_PASSWORD_FIELDS: readonly Path<ForgotPasswordFormValues>[] = ['email']

function ForgotPasswordPage() {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const { t: translateValidation } = useTranslation(I18N_NAMESPACES.VALIDATION)
  const pageTitle = translateCommon(ROUTE_TITLE_KEYS.FORGOT_PASSWORD)

  useDocumentTitle(pageTitle)

  const forgotPasswordSchema = useMemo(
    () => createForgotPasswordSchema(translateValidation),
    [translateValidation],
  )

  const { control, handleSubmit, formState, trigger } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: DEFAULT_FORGOT_PASSWORD_VALUES,
  })
  const { isSubmitting, errors } = formState

  useRevalidateFormOnLocaleChange(errors, trigger, FORGOT_PASSWORD_FIELDS)

  function handleForgotPasswordSubmit(): void {
    // Tích hợp gọi API quên mật khẩu ở bước tiếp theo
  }

  return (
    <section className="w-full">
      <AuthFormHeader title={pageTitle} subtitle={translate('forgotPassword.subtitle')} />

      <form noValidate onSubmit={handleSubmit(handleForgotPasswordSubmit)}>
        <Form component={false} layout="vertical" size="large">
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={translate('fields.emailLabel')}
                htmlFor={AUTH_FORGOT_PASSWORD_FIELD_IDS.EMAIL}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input
                  {...field}
                  id={AUTH_FORGOT_PASSWORD_FIELD_IDS.EMAIL}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  prefix={<MailFilled className="text-foreground-subtle" />}
                  placeholder={translate('fields.emailPlaceholder')}
                  disabled={isSubmitting}
                />
              </Form.Item>
            )}
          />

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {translate('forgotPassword.submitButton')}
          </Button>
        </Form>
      </form>

      <div className="mt-6 text-center">
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeftOutlined />
          <span>{translate('forgotPassword.backToLoginLink')}</span>
        </Link>
      </div>
    </section>
  )
}

export default ForgotPasswordPage
