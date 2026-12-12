import type { TFunction } from 'i18next'
import { z } from 'zod'
import { AUTH_FIELD_LIMITS, AUTH_PATTERNS } from '../constants/auth-validation.constant.ts'
import type { I18N_NAMESPACES } from '../constants/i18n.constant.ts'
import { isCalendarDateInFuture, parseCalendarDate } from '../lib/date.ts'
import { UserGender } from '../types/auth.type.ts'

export type ValidationTranslator = TFunction<typeof I18N_NAMESPACES.VALIDATION>

const utf8Encoder = new TextEncoder()

function isWithinPasswordByteLimit(value: string): boolean {
  return utf8Encoder.encode(value).length <= AUTH_FIELD_LIMITS.PASSWORD_MAX_BYTES
}

function createEmailSchema(t: ValidationTranslator) {
  return z
    .string()
    .trim()
    .min(1, t('emailRequired'))
    .max(
      AUTH_FIELD_LIMITS.EMAIL_MAX_LENGTH,
      t('emailMaxLength', { max: AUTH_FIELD_LIMITS.EMAIL_MAX_LENGTH }),
    )
    .pipe(z.email(t('emailInvalid')))
}

function createStrongPasswordSchema(t: ValidationTranslator) {
  return z
    .string()
    .min(1, t('passwordRequired'))
    .min(
      AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH,
      t('passwordMinLength', { min: AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH }),
    )
    .refine(
      isWithinPasswordByteLimit,
      t('passwordMaxBytes', { maxBytes: AUTH_FIELD_LIMITS.PASSWORD_MAX_BYTES }),
    )
    .regex(AUTH_PATTERNS.PASSWORD_STRENGTH, t('passwordStrength'))
}

function createDateOfBirthSchema(t: ValidationTranslator) {
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const parsedDate = parseCalendarDate(value)
      if (!parsedDate) {
        ctx.addIssue({
          code: 'custom',
          message: t('dateOfBirthInvalid'),
        })
        return
      }

      if (parsedDate.year < AUTH_FIELD_LIMITS.DATE_OF_BIRTH_MIN_YEAR) {
        ctx.addIssue({
          code: 'custom',
          message: t('dateOfBirthMin', { minYear: AUTH_FIELD_LIMITS.DATE_OF_BIRTH_MIN_YEAR }),
        })
        return
      }

      if (isCalendarDateInFuture(parsedDate)) {
        ctx.addIssue({
          code: 'custom',
          message: t('dateOfBirthFuture'),
        })
      }
    })
    .nullable()
}

export function createLoginSchema(t: ValidationTranslator) {
  return z.object({
    email: createEmailSchema(t),
    password: z
      .string()
      .min(1, t('passwordRequired'))
      .max(
        AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH,
        t('passwordMaxLength', { max: AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH }),
      ),
  })
}

export function createForgotPasswordSchema(t: ValidationTranslator) {
  return z.object({
    email: createEmailSchema(t),
  })
}

export function createRegisterSchema(t: ValidationTranslator) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, t('nameRequired'))
        .max(
          AUTH_FIELD_LIMITS.NAME_MAX_LENGTH,
          t('nameMaxLength', { max: AUTH_FIELD_LIMITS.NAME_MAX_LENGTH }),
        ),
      email: createEmailSchema(t),
      password: createStrongPasswordSchema(t),
      confirmPassword: z.string().min(1, t('confirmPasswordRequired')),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('confirmPasswordMismatch'),
      path: ['confirmPassword'],
    })
}

export function createUpdateProfileSchema(t: ValidationTranslator) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, t('nameRequired'))
      .max(
        AUTH_FIELD_LIMITS.NAME_MAX_LENGTH,
        t('nameMaxLength', { max: AUTH_FIELD_LIMITS.NAME_MAX_LENGTH }),
      ),
    gender: z.enum(UserGender).nullable(),
    phone: z
      .string()
      .trim()
      .max(
        AUTH_FIELD_LIMITS.PHONE_MAX_LENGTH,
        t('phoneMaxLength', { max: AUTH_FIELD_LIMITS.PHONE_MAX_LENGTH }),
      )
      .refine((value) => value.length === 0 || AUTH_PATTERNS.PHONE.test(value), {
        message: t('phoneInvalid'),
      }),
    dateOfBirth: createDateOfBirthSchema(t),
    description: z
      .string()
      .max(
        AUTH_FIELD_LIMITS.DESCRIPTION_MAX_LENGTH,
        t('descriptionMaxLength', { max: AUTH_FIELD_LIMITS.DESCRIPTION_MAX_LENGTH }),
      ),
  })
}

export function createChangePasswordSchema(t: ValidationTranslator) {
  return z
    .object({
      currentPassword: z
        .string()
        .min(1, t('currentPasswordRequired'))
        .max(
          AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH,
          t('passwordMaxLength', { max: AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH }),
        ),
      newPassword: z
        .string()
        .min(1, t('newPasswordRequired'))
        .min(
          AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH,
          t('passwordMinLength', { min: AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH }),
        )
        .refine(
          isWithinPasswordByteLimit,
          t('passwordMaxBytes', { maxBytes: AUTH_FIELD_LIMITS.PASSWORD_MAX_BYTES }),
        )
        .regex(AUTH_PATTERNS.PASSWORD_STRENGTH, t('passwordStrength')),
      confirmNewPassword: z.string().min(1, t('confirmPasswordRequired')),
    })
    .refine((data) => data.newPassword !== data.currentPassword, {
      message: t('newPasswordMustDiffer'),
      path: ['newPassword'],
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: t('confirmPasswordMismatch'),
      path: ['confirmNewPassword'],
    })
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>
export type ForgotPasswordFormValues = z.infer<ReturnType<typeof createForgotPasswordSchema>>
export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>
export type UpdateProfileFormValues = z.infer<ReturnType<typeof createUpdateProfileSchema>>
export type ChangePasswordFormValues = z.infer<ReturnType<typeof createChangePasswordSchema>>
