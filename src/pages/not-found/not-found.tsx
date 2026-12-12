import { HomeFilled } from '@ant-design/icons'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import ErrorState from '../../components/feedback/error-state.tsx'
import { ErrorStateCode } from '../../constants/illustration.constant.ts'
import { ROUTES, ROUTE_TITLE_KEYS } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/common/use-document-title.ts'

function NotFoundPage() {
  const { t: translate } = useTranslation()

  useDocumentTitle(translate(ROUTE_TITLE_KEYS.NOT_FOUND))

  return (
    <ErrorState
      code={ErrorStateCode.NOT_FOUND}
      actions={
        <Link to={ROUTES.HOME}>
          <Button type="primary" size="large" icon={<HomeFilled />}>
            {translate('actions.backHome')}
          </Button>
        </Link>
      }
    />
  )
}

export default NotFoundPage
