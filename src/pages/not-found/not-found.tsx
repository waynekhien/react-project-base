import { HomeFilled } from '@ant-design/icons'
import { Button } from 'antd'
import { Link } from 'react-router-dom'
import ErrorState from '../../components/feedback/error-state.tsx'
import { ERROR_STATE_ACTION_COPY, ErrorStateCode } from '../../constants/illustration.constant.ts'
import { ROUTES, ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/common/use-document-title.ts'

function NotFoundPage() {
  useDocumentTitle(ROUTE_TITLES.NOT_FOUND)

  return (
    <ErrorState
      code={ErrorStateCode.NOT_FOUND}
      actions={
        <Link to={ROUTES.HOME}>
          <Button type="primary" size="large" icon={<HomeFilled />}>
            {ERROR_STATE_ACTION_COPY.BACK_HOME}
          </Button>
        </Link>
      }
    />
  )
}

export default NotFoundPage
