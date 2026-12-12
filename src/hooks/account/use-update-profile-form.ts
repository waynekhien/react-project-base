import { zodResolver } from '@hookform/resolvers/zod'
import { App } from 'antd'
import type { BaseSyntheticEvent } from 'react'
import { useCallback, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  DEFAULT_UPDATE_PROFILE_VALUES,
  UPDATE_PROFILE_FORM_FIELDS,
} from '../../constants/account.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { applyServerFormErrors } from '../../lib/apply-server-form-errors.ts'
import { toNonEmptyText } from '../../lib/string.ts'
import { createUpdateProfileSchema } from '../../schemas/auth.schema.ts'
import type { UpdateProfileFormValues } from '../../schemas/auth.schema.ts'
import { useUpdateProfileMutation } from '../../services/auth/auth.mutations.ts'
import type { UpdateProfilePayload, UserProfile } from '../../types/auth.type.ts'
import { useRevalidateFormOnLocaleChange } from '../common/use-revalidate-form-on-locale-change.ts'

function toUpdateProfileFormValues(user: UserProfile): UpdateProfileFormValues {
  return {
    name: user.name,
    gender: user.gender,
    phone: user.phone ?? '',
    dateOfBirth: user.dateOfBirth,
    description: user.description ?? '',
  }
}

function buildUpdateProfilePayload(values: UpdateProfileFormValues): UpdateProfilePayload {
  const normalizedPhone = values.phone.trim()
  const normalizedDescription = values.description.trim()

  return {
    name: values.name,
    gender: values.gender,
    phone: normalizedPhone.length > 0 ? normalizedPhone : null,
    dateOfBirth: values.dateOfBirth,
    description: normalizedDescription.length > 0 ? normalizedDescription : null,
  }
}

export interface UseUpdateProfileFormResult {
  control: Control<UpdateProfileFormValues>
  isDirty: boolean
  isSubmitting: boolean
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>
  onReset: () => void
}

// Hook quản lý form và xử lý submit cập nhật thông tin cá nhân
export function useUpdateProfileForm(
  user: UserProfile | undefined,
): UseUpdateProfileFormResult {
  const { t: translateValidation } = useTranslation(I18N_NAMESPACES.VALIDATION)
  const { message } = App.useApp()
  const { mutate: submitUpdateProfile, isPending } = useUpdateProfileMutation()
  const updateProfileSchema = useMemo(() => createUpdateProfileSchema(translateValidation), [translateValidation])

  const profileFormValues = useMemo<UpdateProfileFormValues | undefined>(
    () => (user ? toUpdateProfileFormValues(user) : undefined),
    [user],
  )

  const { control, handleSubmit, reset, formState, setError, trigger } =
    useForm<UpdateProfileFormValues>({
      resolver: zodResolver(updateProfileSchema),
      defaultValues: DEFAULT_UPDATE_PROFILE_VALUES,
      values: profileFormValues,
    })
  const { isDirty, isSubmitting: isFormSubmitting, errors } = formState
  const isSubmitting = isFormSubmitting || isPending

  useRevalidateFormOnLocaleChange(errors, trigger, UPDATE_PROFILE_FORM_FIELDS)

  const submitHandler = useCallback(
    (values: UpdateProfileFormValues) => {
      submitUpdateProfile(buildUpdateProfilePayload(values), {
        onSuccess: (response) => {
          reset(toUpdateProfileFormValues(response.data))
          const successMessage = toNonEmptyText(response.message)
          if (successMessage !== null) {
            message.success(successMessage)
          }
        },
        onError: (error) => {
          const errorMessage = applyServerFormErrors(error, setError, {
            validFields: UPDATE_PROFILE_FORM_FIELDS,
          })

          if (errorMessage !== null) {
            message.error(errorMessage)
          }
        },
      })
    },
    [message, reset, setError, submitUpdateProfile],
  )

  const onReset = useCallback((): void => {
    reset(profileFormValues ?? DEFAULT_UPDATE_PROFILE_VALUES)
  }, [profileFormValues, reset])

  const onSubmit = handleSubmit(submitHandler)

  return {
    control,
    isDirty,
    isSubmitting,
    onSubmit,
    onReset,
  }
}
