import { LockFilled, MailFilled, UserOutlined } from '@ant-design/icons'
import { Button, Divider, Form, Input } from 'antd'
import { Controller } from 'react-hook-form'
import { Link } from 'react-router-dom'
import GithubAuthButton from '../../components/auth/github-auth-button.tsx'
import GoogleAuthButton from '../../components/auth/google-auth-button.tsx'
import {
  AUTH_REGISTER_COPY,
  AUTH_REGISTER_FIELD_IDS,
  AUTH_SOCIAL_COPY,
} from '../../constants/auth.constant.ts'
import { ROUTES, ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useRegisterForm } from '../../hooks/auth/use-register-form.ts'
import { useDocumentTitle } from '../../hooks/common/use-document-title.ts'
import AuthFormHeader from './components/auth-form-header.tsx'

function RegisterPage() {
  useDocumentTitle(ROUTE_TITLES.REGISTER)

  const { control, isSubmitting, onSubmit } = useRegisterForm()

  return (
    <section className="w-full">
      <AuthFormHeader title={ROUTE_TITLES.REGISTER} subtitle={AUTH_REGISTER_COPY.SUBTITLE} />

      <form noValidate onSubmit={onSubmit}>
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

      <div className="flex flex-col gap-3">
        <GoogleAuthButton
          label={AUTH_SOCIAL_COPY.GOOGLE_REGISTER_BUTTON}
          disabled={isSubmitting}
        />
        <GithubAuthButton
          label={AUTH_SOCIAL_COPY.GITHUB_REGISTER_BUTTON}
          disabled={isSubmitting}
        />
      </div>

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
