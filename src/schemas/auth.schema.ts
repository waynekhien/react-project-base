import { z } from 'zod'
import {
  AUTH_FIELD_LIMITS,
  AUTH_PATTERNS,
  AUTH_VALIDATION_MESSAGES,
} from '../constants/auth-validation.constant.ts'
import { isCalendarDateInFuture, parseCalendarDate } from '../lib/date.ts'
import { UserGender } from '../types/auth.type.ts'

const utf8Encoder = new TextEncoder()

function isWithinPasswordByteLimit(value: string): boolean {
  return utf8Encoder.encode(value).length <= AUTH_FIELD_LIMITS.PASSWORD_MAX_BYTES
}

const emailSchema = z
  .string()
  .trim()
  .min(1, AUTH_VALIDATION_MESSAGES.EMAIL_REQUIRED)
  .max(AUTH_FIELD_LIMITS.EMAIL_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.EMAIL_MAX_LENGTH)
  .pipe(z.email(AUTH_VALIDATION_MESSAGES.EMAIL_INVALID))

const strongPasswordSchema = z
  .string()
  .min(1, AUTH_VALIDATION_MESSAGES.PASSWORD_REQUIRED)
  .min(AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH, AUTH_VALIDATION_MESSAGES.PASSWORD_MIN_LENGTH)
  .refine(isWithinPasswordByteLimit, AUTH_VALIDATION_MESSAGES.PASSWORD_MAX_BYTES)
  .regex(AUTH_PATTERNS.PASSWORD_STRENGTH, AUTH_VALIDATION_MESSAGES.PASSWORD_STRENGTH)

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, AUTH_VALIDATION_MESSAGES.PASSWORD_REQUIRED)
    .max(AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.PASSWORD_MAX_LENGTH),
})

export const forgotPasswordSchema = z.object({
  email: emailSchema,
})

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, AUTH_VALIDATION_MESSAGES.NAME_REQUIRED)
      .max(AUTH_FIELD_LIMITS.NAME_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.NAME_MAX_LENGTH),
    email: emailSchema,
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, AUTH_VALIDATION_MESSAGES.CONFIRM_PASSWORD_REQUIRED),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: AUTH_VALIDATION_MESSAGES.CONFIRM_PASSWORD_MISMATCH,
    path: ['confirmPassword'],
  })

const dateOfBirthSchema = z
  .string()
  .trim()
  .superRefine((value, ctx) => {
    const parsedDate = parseCalendarDate(value)
    if (!parsedDate) {
      ctx.addIssue({
        code: 'custom',
        message: AUTH_VALIDATION_MESSAGES.DATE_OF_BIRTH_INVALID,
      })
      return
    }

    if (parsedDate.year < AUTH_FIELD_LIMITS.DATE_OF_BIRTH_MIN_YEAR) {
      ctx.addIssue({
        code: 'custom',
        message: AUTH_VALIDATION_MESSAGES.DATE_OF_BIRTH_MIN,
      })
      return
    }

    if (isCalendarDateInFuture(parsedDate)) {
      ctx.addIssue({
        code: 'custom',
        message: AUTH_VALIDATION_MESSAGES.DATE_OF_BIRTH_FUTURE,
      })
    }
  })
  .nullable()

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, AUTH_VALIDATION_MESSAGES.NAME_REQUIRED)
    .max(AUTH_FIELD_LIMITS.NAME_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.NAME_MAX_LENGTH),
  gender: z.enum(UserGender).nullable(),
  phone: z
    .string()
    .trim()
    .max(AUTH_FIELD_LIMITS.PHONE_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.PHONE_MAX_LENGTH)
    .refine((value) => value.length === 0 || AUTH_PATTERNS.PHONE.test(value), {
      message: AUTH_VALIDATION_MESSAGES.PHONE_INVALID,
    }),
  dateOfBirth: dateOfBirthSchema,
  description: z
    .string()
    .max(
      AUTH_FIELD_LIMITS.DESCRIPTION_MAX_LENGTH,
      AUTH_VALIDATION_MESSAGES.DESCRIPTION_MAX_LENGTH,
    ),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, AUTH_VALIDATION_MESSAGES.CURRENT_PASSWORD_REQUIRED)
      .max(AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.PASSWORD_MAX_LENGTH),
    newPassword: z
      .string()
      .min(1, AUTH_VALIDATION_MESSAGES.NEW_PASSWORD_REQUIRED)
      .min(AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH, AUTH_VALIDATION_MESSAGES.PASSWORD_MIN_LENGTH)
      .refine(isWithinPasswordByteLimit, AUTH_VALIDATION_MESSAGES.PASSWORD_MAX_BYTES)
      .regex(AUTH_PATTERNS.PASSWORD_STRENGTH, AUTH_VALIDATION_MESSAGES.PASSWORD_STRENGTH),
    confirmNewPassword: z.string().min(1, AUTH_VALIDATION_MESSAGES.CONFIRM_PASSWORD_REQUIRED),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: AUTH_VALIDATION_MESSAGES.NEW_PASSWORD_MUST_DIFFER,
    path: ['newPassword'],
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: AUTH_VALIDATION_MESSAGES.CONFIRM_PASSWORD_MISMATCH,
    path: ['confirmNewPassword'],
  })

export type LoginFormValues = z.infer<typeof loginSchema>
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>
