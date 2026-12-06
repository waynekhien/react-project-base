import { LockFilled, MailFilled, PhoneFilled, UserOutlined } from '@ant-design/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Divider, Form, Input, Select } from 'antd'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { USER_GENDER_OPTIONS } from '../../constants/auth-validation.constant.ts'
import { AUTH_REGISTER_COPY, AUTH_REGISTER_FIELD_IDS } from '../../constants/auth.constant.ts'
import { ROUTES, ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/use-document-title.ts'
import { registerSchema } from '../../schemas/auth.schema.ts'
import type { RegisterFormValues } from '../../schemas/auth.schema.ts'
import type { UserGender } from '../../types/auth.type.ts'
import AuthFormHeader from './components/auth-form-header.tsx'

const GENDER_SELECT_OPTIONS = [...USER_GENDER_OPTIONS]

const DEFAULT_REGISTER_VALUES: RegisterFormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  gender: null,
  phone: '',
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
    <section className="w-full max-w-md">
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
                extra={AUTH_REGISTER_COPY.PASSWORD_HINT}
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

          <Divider plain className="my-4">
            <span className="text-xs font-medium text-foreground-muted">
              {AUTH_REGISTER_COPY.OPTIONAL_SECTION_TITLE}
            </span>
          </Divider>

          <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-4">
            <Controller
              name="gender"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={AUTH_REGISTER_COPY.GENDER_LABEL}
                  htmlFor={AUTH_REGISTER_FIELD_IDS.GENDER}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Select<UserGender | undefined>
                    id={AUTH_REGISTER_FIELD_IDS.GENDER}
                    allowClear
                    options={GENDER_SELECT_OPTIONS}
                    placeholder={AUTH_REGISTER_COPY.GENDER_PLACEHOLDER}
                    value={field.value ?? undefined}
                    onBlur={field.onBlur}
                    onChange={(value) => field.onChange(value ?? null)}
                    disabled={isSubmitting}
                  />
                </Form.Item>
              )}
            />

            <Controller
              name="phone"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={AUTH_REGISTER_COPY.PHONE_LABEL}
                  htmlFor={AUTH_REGISTER_FIELD_IDS.PHONE}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Input
                    {...field}
                    id={AUTH_REGISTER_FIELD_IDS.PHONE}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    prefix={<PhoneFilled className="text-foreground-subtle" />}
                    placeholder={AUTH_REGISTER_COPY.PHONE_PLACEHOLDER}
                    disabled={isSubmitting}
                  />
                </Form.Item>
              )}
            />
          </div>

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
