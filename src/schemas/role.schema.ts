import { z } from 'zod'
import { ROLE_FIELD_LIMITS, ROLE_PATTERNS } from '../constants/rbac.constant.ts'
import type { ValidationTranslator } from './auth.schema.ts'

function createRoleNameSchema(translate: ValidationTranslator) {
  return z
    .string()
    .trim()
    .min(1, translate('roleNameRequired'))
    .max(
      ROLE_FIELD_LIMITS.NAME_MAX_LENGTH,
      translate('roleNameMaxLength', { max: ROLE_FIELD_LIMITS.NAME_MAX_LENGTH }),
    )
}

export function createCreateRoleSchema(translate: ValidationTranslator) {
  return z.object({
    code: z
      .string()
      .trim()
      .min(1, translate('roleCodeRequired'))
      .max(
        ROLE_FIELD_LIMITS.CODE_MAX_LENGTH,
        translate('roleCodeMaxLength', { max: ROLE_FIELD_LIMITS.CODE_MAX_LENGTH }),
      )
      .regex(ROLE_PATTERNS.CODE, translate('roleCodeInvalid')),
    name: createRoleNameSchema(translate),
    description: z.string(),
    permissionCodes: z.array(z.string()),
  })
}

export function createUpdateRoleSchema(translate: ValidationTranslator) {
  return z.object({
    code: z.string(),
    name: createRoleNameSchema(translate),
    description: z.string(),
    permissionCodes: z.array(z.string()),
  })
}

export type RoleFormValues = z.infer<ReturnType<typeof createCreateRoleSchema>>
