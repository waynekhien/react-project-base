import { ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/use-document-title.ts'

function ForgotPasswordPage() {
  useDocumentTitle(ROUTE_TITLES.FORGOT_PASSWORD)

  return (
    <h1 className="text-2xl font-semibold text-heading">{ROUTE_TITLES.FORGOT_PASSWORD}</h1>
  )
}

export default ForgotPasswordPage
