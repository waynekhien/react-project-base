import { LockFilled, MailFilled, UserOutlined } from '@ant-design/icons'
import { Button, Divider, Form, Input } from 'antd'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import GithubAuthButton from '../../components/auth/github-auth-button.tsx'
import GoogleAuthButton from '../../components/auth/google-auth-button.tsx'
import { AUTH_REGISTER_FIELD_IDS } from '../../constants/auth.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { ROUTES, ROUTE_TITLE_KEYS } from '../../constants/routes.constant.ts'
import { useRegisterForm } from '../../hooks/auth/use-register-form.ts'
import { useDocumentTitle } from '../../hooks/common/use-document-title.ts'
import AuthFormHeader from './components/auth-form-header.tsx'

function RegisterPage() {
  const { t: tCommon } = useTranslation()
  const { t } = useTranslation(I18N_NAMESPACES.AUTH)
  const pageTitle = tCommon(ROUTE_TITLE_KEYS.REGISTER)

  useDocumentTitle(pageTitle)

  const { control, isSubmitting, onSubmit } = useRegisterForm()

  return (
    <section className="w-full">
      <AuthFormHeader title={pageTitle} subtitle={t('register.subtitle')} />

      <form noValidate onSubmit={onSubmit}>
        <Form component={false} layout="vertical" size="large">
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={t('fields.nameLabel')}
                htmlFor={AUTH_REGISTER_FIELD_IDS.NAME}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input
                  {...field}
                  id={AUTH_REGISTER_FIELD_IDS.NAME}
                  autoComplete="name"
                  prefix={<UserOutlined className="text-foreground-subtle" />}
                  placeholder={t('fields.namePlaceholder')}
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
                label={t('fields.emailLabel')}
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
                  placeholder={t('fields.emailPlaceholder')}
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
                label={t('fields.passwordLabel')}
                htmlFor={AUTH_REGISTER_FIELD_IDS.PASSWORD}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input.Password
                  {...field}
                  id={AUTH_REGISTER_FIELD_IDS.PASSWORD}
                  autoComplete="new-password"
                  prefix={<LockFilled className="text-foreground-subtle" />}
                  placeholder={t('fields.passwordPlaceholder')}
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
                label={t('fields.confirmPasswordLabel')}
                htmlFor={AUTH_REGISTER_FIELD_IDS.CONFIRM_PASSWORD}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
              >
                <Input.Password
                  {...field}
                  id={AUTH_REGISTER_FIELD_IDS.CONFIRM_PASSWORD}
                  autoComplete="new-password"
                  prefix={<LockFilled className="text-foreground-subtle" />}
                  placeholder={t('fields.confirmPasswordPlaceholder')}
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
            {t('register.submitButton')}
          </Button>
        </Form>
      </form>

      <Divider plain className="my-5">
        <span className="text-xs font-medium text-foreground-muted">{t('social.divider')}</span>
      </Divider>

      <div className="flex flex-col gap-3">
        <GoogleAuthButton label={t('social.googleRegister')} disabled={isSubmitting} />
        <GithubAuthButton label={t('social.githubRegister')} disabled={isSubmitting} />
      </div>

      <p className="mt-6 text-center text-sm text-foreground-muted">
        {t('register.loginPrompt')}{' '}
        <Link to={ROUTES.LOGIN} className="font-semibold text-primary hover:underline">
          {t('register.loginLink')}
        </Link>
      </p>
    </section>
  )
}

export default RegisterPage
