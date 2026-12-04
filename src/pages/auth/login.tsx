import { ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/use-document-title.ts'

function LoginPage() {
  useDocumentTitle(ROUTE_TITLES.LOGIN)

  return <h1 className="text-2xl font-semibold text-heading">{ROUTE_TITLES.LOGIN}</h1>
}

export default LoginPage
