import { z } from 'zod'
import {
  AUTH_FIELD_LIMITS,
  AUTH_VALIDATION_MESSAGES,
} from '../constants/auth-validation.constant.ts'

const emailSchema = z
  .string()
  .trim()
  .min(1, AUTH_VALIDATION_MESSAGES.EMAIL_REQUIRED)
  .max(AUTH_FIELD_LIMITS.EMAIL_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.EMAIL_MAX_LENGTH)
  .pipe(z.email(AUTH_VALIDATION_MESSAGES.EMAIL_INVALID))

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

export type LoginFormValues = z.infer<typeof loginSchema>
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>
