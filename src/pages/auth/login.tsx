import { LockFilled, MailFilled } from '@ant-design/icons'
import { Button, Divider, Form, Input } from 'antd'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import GithubAuthButton from '../../components/auth/github-auth-button.tsx'
import GoogleAuthButton from '../../components/auth/google-auth-button.tsx'
import { AUTH_LOGIN_FIELD_IDS } from '../../constants/auth.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { ROUTES, ROUTE_TITLE_KEYS } from '../../constants/routes.constant.ts'
import { useLoginForm } from '../../hooks/auth/use-login-form.ts'
import { useDocumentTitle } from '../../hooks/common/use-document-title.ts'
import AuthFormHeader from './components/auth-form-header.tsx'

function LoginPage() {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const pageTitle = translateCommon(ROUTE_TITLE_KEYS.LOGIN)

  useDocumentTitle(pageTitle)

  const { control, isSubmitting, onSubmit } = useLoginForm()

  return (
    <section className="w-full">
      <AuthFormHeader title={pageTitle} subtitle={translate('login.subtitle')} />

      <form noValidate onSubmit={onSubmit}>
        <Form component={false} layout="vertical" size="large">
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={translate('fields.emailLabel')}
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
                  placeholder={translate('fields.emailPlaceholder')}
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
                label={translate('fields.passwordLabel')}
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
                  placeholder={translate('fields.passwordPlaceholder')}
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
              {translate('login.forgotPasswordLink')}
            </Link>
          </div>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {translate('login.submitButton')}
          </Button>
        </Form>
      </form>

      <Divider plain className="my-5">
        <span className="text-xs font-medium text-foreground-muted">{translate('social.divider')}</span>
      </Divider>

      <div className="flex flex-col gap-3">
        <GoogleAuthButton label={translate('social.googleLogin')} disabled={isSubmitting} />
        <GithubAuthButton label={translate('social.githubLogin')} disabled={isSubmitting} />
      </div>

      <p className="mt-6 text-center text-sm text-foreground-muted">
        {translate('login.registerPrompt')}{' '}
        <Link to={ROUTES.REGISTER} className="font-semibold text-primary hover:underline">
          {translate('login.registerLink')}
        </Link>
      </p>
    </section>
  )
}

export default LoginPage
