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

function createEmailSchema(translate: ValidationTranslator) {
  return z
    .string()
    .trim()
    .min(1, translate('emailRequired'))
    .max(
      AUTH_FIELD_LIMITS.EMAIL_MAX_LENGTH,
      translate('emailMaxLength', { max: AUTH_FIELD_LIMITS.EMAIL_MAX_LENGTH }),
    )
    .pipe(z.email(translate('emailInvalid')))
}

function createStrongPasswordSchema(translate: ValidationTranslator) {
  return z
    .string()
    .min(1, translate('passwordRequired'))
    .min(
      AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH,
      translate('passwordMinLength', { min: AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH }),
    )
    .refine(
      isWithinPasswordByteLimit,
      translate('passwordMaxBytes', { maxBytes: AUTH_FIELD_LIMITS.PASSWORD_MAX_BYTES }),
    )
    .regex(AUTH_PATTERNS.PASSWORD_STRENGTH, translate('passwordStrength'))
}

function createDateOfBirthSchema(translate: ValidationTranslator) {
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const parsedDate = parseCalendarDate(value)
      if (!parsedDate) {
        ctx.addIssue({
          code: 'custom',
          message: translate('dateOfBirthInvalid'),
        })
        return
      }

      if (parsedDate.year < AUTH_FIELD_LIMITS.DATE_OF_BIRTH_MIN_YEAR) {
        ctx.addIssue({
          code: 'custom',
          message: translate('dateOfBirthMin', { minYear: AUTH_FIELD_LIMITS.DATE_OF_BIRTH_MIN_YEAR }),
        })
        return
      }

      if (isCalendarDateInFuture(parsedDate)) {
        ctx.addIssue({
          code: 'custom',
          message: translate('dateOfBirthFuture'),
        })
      }
    })
    .nullable()
}

export function createLoginSchema(translate: ValidationTranslator) {
  return z.object({
    email: createEmailSchema(translate),
    password: z
      .string()
      .min(1, translate('passwordRequired'))
      .max(
        AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH,
        translate('passwordMaxLength', { max: AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH }),
      ),
  })
}

export function createForgotPasswordSchema(translate: ValidationTranslator) {
  return z.object({
    email: createEmailSchema(translate),
  })
}

export function createRegisterSchema(translate: ValidationTranslator) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, translate('nameRequired'))
        .max(
          AUTH_FIELD_LIMITS.NAME_MAX_LENGTH,
          translate('nameMaxLength', { max: AUTH_FIELD_LIMITS.NAME_MAX_LENGTH }),
        ),
      email: createEmailSchema(translate),
      password: createStrongPasswordSchema(translate),
      confirmPassword: z.string().min(1, translate('confirmPasswordRequired')),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: translate('confirmPasswordMismatch'),
      path: ['confirmPassword'],
    })
}

export function createUpdateProfileSchema(translate: ValidationTranslator) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, translate('nameRequired'))
      .max(
        AUTH_FIELD_LIMITS.NAME_MAX_LENGTH,
        translate('nameMaxLength', { max: AUTH_FIELD_LIMITS.NAME_MAX_LENGTH }),
      ),
    gender: z.enum(UserGender).nullable(),
    phone: z
      .string()
      .trim()
      .max(
        AUTH_FIELD_LIMITS.PHONE_MAX_LENGTH,
        translate('phoneMaxLength', { max: AUTH_FIELD_LIMITS.PHONE_MAX_LENGTH }),
      )
      .refine((value) => value.length === 0 || AUTH_PATTERNS.PHONE.test(value), {
        message: translate('phoneInvalid'),
      }),
    dateOfBirth: createDateOfBirthSchema(translate),
    description: z
      .string()
      .max(
        AUTH_FIELD_LIMITS.DESCRIPTION_MAX_LENGTH,
        translate('descriptionMaxLength', { max: AUTH_FIELD_LIMITS.DESCRIPTION_MAX_LENGTH }),
      ),
  })
}

function createNewPasswordSchema(translate: ValidationTranslator) {
  return z
    .string()
    .min(1, translate('newPasswordRequired'))
    .min(
      AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH,
      translate('passwordMinLength', { min: AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH }),
    )
    .refine(
      isWithinPasswordByteLimit,
      translate('passwordMaxBytes', { maxBytes: AUTH_FIELD_LIMITS.PASSWORD_MAX_BYTES }),
    )
    .regex(AUTH_PATTERNS.PASSWORD_STRENGTH, translate('passwordStrength'))
}

export function createChangePasswordSchema(translate: ValidationTranslator) {
  return z
    .object({
      currentPassword: z
        .string()
        .min(1, translate('currentPasswordRequired'))
        .max(
          AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH,
          translate('passwordMaxLength', { max: AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH }),
        ),
      newPassword: createNewPasswordSchema(translate),
      confirmNewPassword: z.string().min(1, translate('confirmPasswordRequired')),
    })
    .refine((data) => data.newPassword !== data.currentPassword, {
      message: translate('newPasswordMustDiffer'),
      path: ['newPassword'],
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: translate('confirmPasswordMismatch'),
      path: ['confirmNewPassword'],
    })
}

export function createSetPasswordSchema(translate: ValidationTranslator) {
  return z
    .object({
      newPassword: createNewPasswordSchema(translate),
      confirmNewPassword: z.string().min(1, translate('confirmPasswordRequired')),
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: translate('confirmPasswordMismatch'),
      path: ['confirmNewPassword'],
    })
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>
export type ForgotPasswordFormValues = z.infer<ReturnType<typeof createForgotPasswordSchema>>
export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>
export type UpdateProfileFormValues = z.infer<ReturnType<typeof createUpdateProfileSchema>>
export type ChangePasswordFormValues = z.infer<ReturnType<typeof createChangePasswordSchema>>
export type SetPasswordFormValues = z.infer<ReturnType<typeof createSetPasswordSchema>>
