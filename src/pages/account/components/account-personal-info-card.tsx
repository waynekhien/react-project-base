import { ProCard } from '@ant-design/pro-components'
import { DatePicker, Form, Input, Select } from 'antd'
import { useMemo } from 'react'
import type { BaseSyntheticEvent } from 'react'
import { Controller } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ACCOUNT_PROFILE_FIELD_IDS } from '../../../constants/account.constant.ts'
import {
  AUTH_FIELD_LIMITS,
  USER_GENDER_OPTIONS,
} from '../../../constants/auth-validation.constant.ts'
import { DATE_FORMATS } from '../../../constants/date.constant.ts'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import {
  formatDayjsToApiDate,
  isDateOutsideBirthRange,
  parseApiDateToDayjs,
} from '../../../lib/date.ts'
import type { UpdateProfileFormValues } from '../../../schemas/auth.schema.ts'
import type { UserGender, UserProfile } from '../../../types/auth.type.ts'
import GenderOptionLabel from './gender-option-label.tsx'

const DESCRIPTION_TEXTAREA_ROWS = 8

interface ResolvedGenderSelectOption {
  label: string
  value: UserGender
  iconSrc: string
}

interface AccountPersonalInfoCardProps {
  user: UserProfile
  control: Control<UpdateProfileFormValues>
  formId: string
  isSubmitting: boolean
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>
}

function AccountPersonalInfoCard({
  user,
  control,
  formId,
  isSubmitting,
  onSubmit,
}: AccountPersonalInfoCardProps) {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.ACCOUNT)

  const genderSelectOptions = useMemo<ResolvedGenderSelectOption[]>(
    () =>
      USER_GENDER_OPTIONS.map((option) => ({
        label: translateCommon(option.labelKey),
        value: option.value,
        iconSrc: option.iconSrc,
      })),
    [translateCommon],
  )

  return (
    <ProCard variant="outlined" className="h-full bg-surface-gradient shadow-sm">
      <div>
        <h2 className="m-0 text-base font-semibold leading-6 text-heading">
          {translate('personalInfo.title')}
        </h2>
        <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
          {translate('personalInfo.subtitle')}
        </p>
      </div>

      <form id={formId} noValidate onSubmit={onSubmit} className="mt-5">
        <Form component={false} layout="vertical">
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <Controller
              name="name"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={translate('personalInfo.nameLabel')}
                  htmlFor={ACCOUNT_PROFILE_FIELD_IDS.NAME}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Input
                    {...field}
                    id={ACCOUNT_PROFILE_FIELD_IDS.NAME}
                    autoComplete="name"
                    maxLength={AUTH_FIELD_LIMITS.NAME_MAX_LENGTH}
                    placeholder={translate('personalInfo.namePlaceholder')}
                    disabled={isSubmitting}
                  />
                </Form.Item>
              )}
            />

            <Form.Item
              label={translate('personalInfo.emailLabel')}
              htmlFor={ACCOUNT_PROFILE_FIELD_IDS.EMAIL}
            >
              <Input id={ACCOUNT_PROFILE_FIELD_IDS.EMAIL} value={user.email} disabled />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 xl:grid-cols-3">
            <Controller
              name="phone"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={translate('personalInfo.phoneLabel')}
                  htmlFor={ACCOUNT_PROFILE_FIELD_IDS.PHONE}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Input
                    {...field}
                    id={ACCOUNT_PROFILE_FIELD_IDS.PHONE}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={AUTH_FIELD_LIMITS.PHONE_MAX_LENGTH}
                    placeholder={translate('personalInfo.phonePlaceholder')}
                    disabled={isSubmitting}
                  />
                </Form.Item>
              )}
            />

            <Controller
              name="gender"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={translate('personalInfo.genderLabel')}
                  htmlFor={ACCOUNT_PROFILE_FIELD_IDS.GENDER}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Select<UserGender | undefined, ResolvedGenderSelectOption>
                    id={ACCOUNT_PROFILE_FIELD_IDS.GENDER}
                    allowClear
                    placeholder={translate('personalInfo.genderPlaceholder')}
                    options={genderSelectOptions}
                    optionRender={(option) => (
                      <GenderOptionLabel
                        iconSrc={option.data.iconSrc}
                        label={option.data.label}
                      />
                    )}
                    labelRender={({ label, value }) => {
                      const selectedOption = genderSelectOptions.find(
                        (item) => item.value === value,
                      )
                      if (!selectedOption) {
                        return label
                      }

                      return (
                        <GenderOptionLabel
                          iconSrc={selectedOption.iconSrc}
                          label={selectedOption.label}
                        />
                      )
                    }}
                    value={field.value ?? undefined}
                    onBlur={field.onBlur}
                    onChange={(value) => field.onChange(value ?? null)}
                    disabled={isSubmitting}
                  />
                </Form.Item>
              )}
            />

            <Controller
              name="dateOfBirth"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={translate('personalInfo.dateOfBirthLabel')}
                  htmlFor={ACCOUNT_PROFILE_FIELD_IDS.DATE_OF_BIRTH}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                  className="sm:col-span-2 xl:col-span-1"
                >
                  <DatePicker
                    id={ACCOUNT_PROFILE_FIELD_IDS.DATE_OF_BIRTH}
                    className="w-full"
                    allowClear
                    format={DATE_FORMATS.DISPLAY_DATE}
                    placeholder={translate('personalInfo.dateOfBirthPlaceholder')}
                    disabledDate={isDateOutsideBirthRange}
                    value={parseApiDateToDayjs(field.value)}
                    onBlur={field.onBlur}
                    onChange={(date) => field.onChange(formatDayjsToApiDate(date))}
                    disabled={isSubmitting}
                  />
                </Form.Item>
              )}
            />
          </div>

          <Controller
            name="description"
            control={control}
            render={({ field, fieldState }) => (
              <Form.Item
                label={translate('personalInfo.descriptionLabel')}
                htmlFor={ACCOUNT_PROFILE_FIELD_IDS.DESCRIPTION}
                validateStatus={fieldState.error ? 'error' : undefined}
                help={fieldState.error?.message}
                className="mb-5"
              >
                <Input.TextArea
                  {...field}
                  id={ACCOUNT_PROFILE_FIELD_IDS.DESCRIPTION}
                  rows={DESCRIPTION_TEXTAREA_ROWS}
                  maxLength={AUTH_FIELD_LIMITS.DESCRIPTION_MAX_LENGTH}
                  showCount
                  placeholder={translate('personalInfo.descriptionPlaceholder')}
                  disabled={isSubmitting}
                />
              </Form.Item>
            )}
          />
        </Form>
      </form>
    </ProCard>
  )
}

export default AccountPersonalInfoCard
