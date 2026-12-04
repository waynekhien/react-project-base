import { Button, Result } from 'antd'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.constant.ts'

function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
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
