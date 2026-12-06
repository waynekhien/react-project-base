import { LockFilled, MailFilled, UserOutlined } from '@ant-design/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Divider, Form, Input } from 'antd'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import GoogleAuthButton from '../../components/google-auth-button.tsx'
import {
  AUTH_REGISTER_COPY,
  AUTH_REGISTER_FIELD_IDS,
  AUTH_SOCIAL_COPY,
} from '../../constants/auth.constant.ts'
import { ROUTES, ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/use-document-title.ts'
import { registerSchema } from '../../schemas/auth.schema.ts'
import type { RegisterFormValues } from '../../schemas/auth.schema.ts'
import AuthFormHeader from './components/auth-form-header.tsx'

const DEFAULT_REGISTER_VALUES: RegisterFormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

function RegisterPage() {
  useDocumentTitle(ROUTE_TITLES.REGISTER)

  const { control, handleSubmit, formState } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: DEFAULT_REGISTER_VALUES,
  })
  const { isSubmitting } = formState

  function handleRegisterSubmit(): void {
    // Tích hợp gọi API đăng ký ở bước tiếp theo
  }

  return (
    <section className="w-full">
      <AuthFormHeader title={ROUTE_TITLES.REGISTER} subtitle={AUTH_REGISTER_COPY.SUBTITLE} />

      <form noValidate onSubmit={handleSubmit(handleRegisterSubmit)}>
        <Form component={false} layout="vertical" size="large">
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={AUTH_REGISTER_COPY.NAME_LABEL}
                htmlFor={AUTH_REGISTER_FIELD_IDS.NAME}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input
                  {...field}
                  id={AUTH_REGISTER_FIELD_IDS.NAME}
                  autoComplete="name"
                  prefix={<UserOutlined className="text-foreground-subtle" />}
                  placeholder={AUTH_REGISTER_COPY.NAME_PLACEHOLDER}
                  disabled={isSubmitting}
                />
              </Form.Item>
            )}
          />

          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={AUTH_REGISTER_COPY.EMAIL_LABEL}
                htmlFor={AUTH_REGISTER_FIELD_IDS.EMAIL}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input
                  {...field}
                  id={AUTH_REGISTER_FIELD_IDS.EMAIL}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  prefix={<MailFilled className="text-foreground-subtle" />}
                  placeholder={AUTH_REGISTER_COPY.EMAIL_PLACEHOLDER}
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
                label={AUTH_REGISTER_COPY.PASSWORD_LABEL}
                htmlFor={AUTH_REGISTER_FIELD_IDS.PASSWORD}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input.Password
                  {...field}
                  id={AUTH_REGISTER_FIELD_IDS.PASSWORD}
                  autoComplete="new-password"
                  prefix={<LockFilled className="text-foreground-subtle" />}
                  placeholder={AUTH_REGISTER_COPY.PASSWORD_PLACEHOLDER}
                  disabled={isSubmitting}
                />
              </Form.Item>
            )}
          />

          <Controller
            name="confirmPassword"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={AUTH_REGISTER_COPY.CONFIRM_PASSWORD_LABEL}
                htmlFor={AUTH_REGISTER_FIELD_IDS.CONFIRM_PASSWORD}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input.Password
                  {...field}
                  id={AUTH_REGISTER_FIELD_IDS.CONFIRM_PASSWORD}
                  autoComplete="new-password"
                  prefix={<LockFilled className="text-foreground-subtle" />}
                  placeholder={AUTH_REGISTER_COPY.CONFIRM_PASSWORD_PLACEHOLDER}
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
            {AUTH_REGISTER_COPY.SUBMIT_BUTTON}
          </Button>
        </Form>
      </form>

      <Divider plain className="my-5">
        <span className="text-xs font-medium text-foreground-muted">
          {AUTH_SOCIAL_COPY.DIVIDER_TEXT}
        </span>
      </Divider>

      <GoogleAuthButton label={AUTH_SOCIAL_COPY.GOOGLE_REGISTER_BUTTON} disabled={isSubmitting} />

      <p className="mt-6 text-center text-sm text-foreground-muted">
        {AUTH_REGISTER_COPY.LOGIN_PROMPT}{' '}
        <Link to={ROUTES.LOGIN} className="font-semibold text-primary hover:underline">
          {AUTH_REGISTER_COPY.LOGIN_LINK}
        </Link>
      </p>
    </section>
  )
}

export default RegisterPage
