import { useEffect } from 'react'
import { ENV } from '../../constants/env.constant.ts'

const DOCUMENT_TITLE_SEPARATOR = ' - '

export function formatDocumentTitle(pageTitle?: string): string {
  const trimmedTitle = pageTitle?.trim()
  if (!trimmedTitle) {
    return ENV.APP_NAME
  }

  return `${trimmedTitle}${DOCUMENT_TITLE_SEPARATOR}${ENV.APP_NAME}`
}

export function useDocumentTitle(pageTitle?: string): void {
  useEffect(() => {
    document.title = formatDocumentTitle(pageTitle)

    return () => {
      document.title = ENV.APP_NAME
    }
  }, [pageTitle])
}
