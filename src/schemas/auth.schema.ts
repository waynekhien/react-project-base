import { z } from 'zod'
import {
  AUTH_FIELD_LIMITS,
  AUTH_PATTERNS,
  AUTH_VALIDATION_MESSAGES,
} from '../constants/auth-validation.constant.ts'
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

const optionalPhoneSchema = z
  .string()
  .trim()
  .max(AUTH_FIELD_LIMITS.PHONE_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.PHONE_MAX_LENGTH)
  .refine(
    (value) => value.length === 0 || AUTH_PATTERNS.PHONE.test(value),
    AUTH_VALIDATION_MESSAGES.PHONE_INVALID,
  )

const nullableGenderSchema = z
  .enum([UserGender.MALE, UserGender.FEMALE, UserGender.OTHER])
  .nullable()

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
    gender: nullableGenderSchema,
    phone: optionalPhoneSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: AUTH_VALIDATION_MESSAGES.CONFIRM_PASSWORD_MISMATCH,
    path: ['confirmPassword'],
  })

export type LoginFormValues = z.infer<typeof loginSchema>
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
