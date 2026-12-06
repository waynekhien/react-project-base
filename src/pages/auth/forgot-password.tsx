import { ArrowLeftOutlined, MailFilled } from '@ant-design/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Form, Input } from 'antd'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import {
  AUTH_FORGOT_PASSWORD_COPY,
  AUTH_FORGOT_PASSWORD_FIELD_IDS,
} from '../../constants/auth.constant.ts'
import { ROUTES, ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/use-document-title.ts'
import { forgotPasswordSchema } from '../../schemas/auth.schema.ts'
import type { ForgotPasswordFormValues } from '../../schemas/auth.schema.ts'
import AuthFormHeader from './components/auth-form-header.tsx'

const DEFAULT_FORGOT_PASSWORD_VALUES: ForgotPasswordFormValues = {
  email: '',
}

function ForgotPasswordPage() {
  useDocumentTitle(ROUTE_TITLES.FORGOT_PASSWORD)

  const { control, handleSubmit, formState } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: DEFAULT_FORGOT_PASSWORD_VALUES,
  })
  const { isSubmitting } = formState

  function handleForgotPasswordSubmit(): void {
    // Tích hợp gọi API quên mật khẩu ở bước tiếp theo
  }

  return (
    <section className="w-full max-w-md">
      <AuthFormHeader
        title={ROUTE_TITLES.FORGOT_PASSWORD}
        subtitle={AUTH_FORGOT_PASSWORD_COPY.SUBTITLE}
      />

      <form noValidate onSubmit={handleSubmit(handleForgotPasswordSubmit)}>
        <Form component={false} layout="vertical" size="large">
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={AUTH_FORGOT_PASSWORD_COPY.EMAIL_LABEL}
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
                  placeholder={AUTH_FORGOT_PASSWORD_COPY.EMAIL_PLACEHOLDER}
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
            {AUTH_FORGOT_PASSWORD_COPY.SUBMIT_BUTTON}
          </Button>
        </Form>
      </form>

      <div className="mt-6 text-center">
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeftOutlined />
          <span>{AUTH_FORGOT_PASSWORD_COPY.BACK_TO_LOGIN_LINK}</span>
        </Link>
      </div>
    </section>
  )
}

export default ForgotPasswordPage
