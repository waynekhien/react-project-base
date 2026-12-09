import { Button, Result } from 'antd'
import { Link } from 'react-router-dom'
import { ROUTES, ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useDocumentTitle } from '../../hooks/common/use-document-title.ts'

function NotFoundPage() {
  useDocumentTitle(ROUTE_TITLES.NOT_FOUND)

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <Result
        status="404"
        title="404"
        subTitle="Trang bạn tìm không tồn tại."
        extra={
          <Link to={ROUTES.HOME}>
            <Button type="primary">Về trang chủ</Button>
          </Link>
        }
      />
    </main>
  )
}

export default NotFoundPage
