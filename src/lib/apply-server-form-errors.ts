import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { AUTH_ERROR_CODES } from '../constants/auth-validation.constant.ts'
import { getApiErrorMessage, getValidationErrorDetails, parseApiError } from './api-error.ts'

export const SERVER_FORM_ERROR_TYPE = 'server'

export type ErrorCodeFieldTarget<TFieldValues extends FieldValues> =
  | Path<TFieldValues>
  | readonly Path<TFieldValues>[]

export interface ApplyServerFormErrorsOptions<TFieldValues extends FieldValues> {
  validFields: readonly Path<TFieldValues>[]
  errorCodeFieldMap?: Partial<Record<string, ErrorCodeFieldTarget<TFieldValues>>>
}

function isFieldList<TFieldValues extends FieldValues>(
  target: ErrorCodeFieldTarget<TFieldValues>,
): target is readonly Path<TFieldValues>[] {
  return Array.isArray(target)
}

function findMatchingField<TFieldValues extends FieldValues>(
  fieldName: string,
  validFields: readonly Path<TFieldValues>[],
): Path<TFieldValues> | undefined {
  return validFields.find((field) => field === fieldName)
}

// Ánh xạ lỗi BE (errorCode & details 422) vào đúng field của react-hook-form và trả về message từ BE
export function applyServerFormErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
  options: ApplyServerFormErrorsOptions<TFieldValues>,
): string | null {
  const { validFields, errorCodeFieldMap } = options
  const apiError = parseApiError(error)
  const errorMessage = getApiErrorMessage(error)

  if (apiError === null) {
    return errorMessage
  }

  const mappedTarget = errorCodeFieldMap?.[apiError.errorCode]
  if (mappedTarget !== undefined && errorMessage !== null) {
    if (isFieldList(mappedTarget)) {
      const lastIndex = mappedTarget.length - 1
      mappedTarget.forEach((field, index) => {
        const isLastField = index === lastIndex
        setError(
          field,
          isLastField
            ? { type: SERVER_FORM_ERROR_TYPE, message: errorMessage }
            : { type: SERVER_FORM_ERROR_TYPE },
          { shouldFocus: isLastField },
        )
      })
      return errorMessage
    }

    setError(
      mappedTarget,
      { type: SERVER_FORM_ERROR_TYPE, message: errorMessage },
      { shouldFocus: true },
    )
    return errorMessage
  }

  if (apiError.errorCode === AUTH_ERROR_CODES.REQUEST_PAYLOAD_VALIDATION_ERROR) {
    const validationDetails = getValidationErrorDetails(apiError)
    if (validationDetails !== null) {
      let hasFocusedField = false

      for (const [fieldName, messages] of Object.entries(validationDetails)) {
        const matchedField = findMatchingField(fieldName, validFields)
        const firstMessage = messages.find((item) => item.trim().length > 0)?.trim()

        if (matchedField !== undefined && firstMessage !== undefined) {
          setError(
            matchedField,
            { type: SERVER_FORM_ERROR_TYPE, message: firstMessage },
            { shouldFocus: !hasFocusedField },
          )
          hasFocusedField = true
        }
      }
    }
  }

  return errorMessage
}
