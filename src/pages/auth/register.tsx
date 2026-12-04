import { ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/use-document-title.ts'

function RegisterPage() {
  useDocumentTitle(ROUTE_TITLES.REGISTER)

  return <h1 className="text-2xl font-semibold text-heading">{ROUTE_TITLES.REGISTER}</h1>
}

export default RegisterPage
