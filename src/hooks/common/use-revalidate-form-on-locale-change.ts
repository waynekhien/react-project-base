import { useEffect, useRef } from 'react'
import type { FieldErrors, FieldValues, Path, UseFormTrigger } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { SERVER_FORM_ERROR_TYPE } from '../../lib/apply-server-form-errors.ts'

export function useRevalidateFormOnLocaleChange<TFieldValues extends FieldValues>(
  errors: FieldErrors<TFieldValues>,
  trigger: UseFormTrigger<TFieldValues>,
  fieldNames: readonly Path<TFieldValues>[],
): void {
  const { i18n } = useTranslation()
  const activeLocale = i18n.resolvedLanguage ?? i18n.language
  const previousLocaleRef = useRef(activeLocale)
  const errorsRef = useRef(errors)

  useEffect(() => {
    errorsRef.current = errors
  }, [errors])

  useEffect(() => {
    if (previousLocaleRef.current === activeLocale) {
      return
    }
    previousLocaleRef.current = activeLocale

    const clientErrorFields = fieldNames.filter((fieldName) => {
      const fieldError = errorsRef.current[fieldName]
      return fieldError !== undefined && fieldError.type !== SERVER_FORM_ERROR_TYPE
    })

    if (clientErrorFields.length > 0) {
      void trigger(clientErrorFields)
    }
  }, [activeLocale, fieldNames, trigger])
}
