import { LockFilled, MailFilled } from '@ant-design/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Divider, Form, Input } from 'antd'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import GoogleAuthButton from '../../components/google-auth-button.tsx'
import {
  AUTH_LOGIN_COPY,
  AUTH_LOGIN_FIELD_IDS,
  AUTH_SOCIAL_COPY,
} from '../../constants/auth.constant.ts'
import { ROUTES, ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/use-document-title.ts'
import { loginSchema } from '../../schemas/auth.schema.ts'
import type { LoginFormValues } from '../../schemas/auth.schema.ts'
import AuthFormHeader from './components/auth-form-header.tsx'

const DEFAULT_LOGIN_VALUES: LoginFormValues = {
  email: '',
  password: '',
}

function LoginPage() {
  useDocumentTitle(ROUTE_TITLES.LOGIN)

  const { control, handleSubmit, formState } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: DEFAULT_LOGIN_VALUES,
  })
  const { isSubmitting } = formState

  function handleLoginSubmit(): void {
    // Tích hợp gọi API đăng nhập ở bước tiếp theo
  }

  return (
    <section className="w-full">
      <AuthFormHeader title={ROUTE_TITLES.LOGIN} subtitle={AUTH_LOGIN_COPY.SUBTITLE} />

      <form noValidate onSubmit={handleSubmit(handleLoginSubmit)}>
        <Form component={false} layout="vertical" size="large">
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={AUTH_LOGIN_COPY.EMAIL_LABEL}
                htmlFor={AUTH_LOGIN_FIELD_IDS.EMAIL}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input
                  {...field}
                  id={AUTH_LOGIN_FIELD_IDS.EMAIL}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  prefix={<MailFilled className="text-foreground-subtle" />}
                  placeholder={AUTH_LOGIN_COPY.EMAIL_PLACEHOLDER}
                  disabled={isSubmitting}
                />
              </Form.Item>
            )}
          />

          <Controller
            name="password"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={AUTH_LOGIN_COPY.PASSWORD_LABEL}
                htmlFor={AUTH_LOGIN_FIELD_IDS.PASSWORD}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
                className="mb-3"
              >
                <Input.Password
                  {...field}
                  id={AUTH_LOGIN_FIELD_IDS.PASSWORD}
                  autoComplete="current-password"
                  prefix={<LockFilled className="text-foreground-subtle" />}
                  placeholder={AUTH_LOGIN_COPY.PASSWORD_PLACEHOLDER}
                  disabled={isSubmitting}
                />
              </Form.Item>
            )}
          />

          <div className="mb-6 flex justify-end">
            <Link
              to={ROUTES.FORGOT_PASSWORD}
              className="text-sm font-medium text-primary hover:underline"
            >
              {AUTH_LOGIN_COPY.FORGOT_PASSWORD_LINK}
            </Link>
          </div>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {AUTH_LOGIN_COPY.SUBMIT_BUTTON}
          </Button>
        </Form>
      </form>

      <Divider plain className="my-5">
        <span className="text-xs font-medium text-foreground-muted">
          {AUTH_SOCIAL_COPY.DIVIDER_TEXT}
        </span>
      </Divider>

      <GoogleAuthButton label={AUTH_SOCIAL_COPY.GOOGLE_LOGIN_BUTTON} disabled={isSubmitting} />

      <p className="mt-6 text-center text-sm text-foreground-muted">
        {AUTH_LOGIN_COPY.REGISTER_PROMPT}{' '}
        <Link to={ROUTES.REGISTER} className="font-semibold text-primary hover:underline">
          {AUTH_LOGIN_COPY.REGISTER_LINK}
        </Link>
      </p>
    </section>
  )
}

export default LoginPage
