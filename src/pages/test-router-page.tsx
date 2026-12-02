import { ArrowLeftOutlined } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { Button, Tag, Typography } from 'antd'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants/routes.constant.ts'

function TestRouterPage() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <ProCard title="Trang test React Router" variant="outlined" className="max-w-lg shadow-sm">
        <Typography.Paragraph className="mb-4 text-slate-600">
          Điều hướng hoạt động bình thường. Đường dẫn hiện tại:{' '}
          <Tag color="blue">{location.pathname}</Tag>
        </Typography.Paragraph>
        <Button type="primary" icon={<ArrowLeftOutlined />} onClick={() => navigate(ROUTES.HOME)}>
          Quay lại trang chủ
        </Button>
      </ProCard>
    </main>
  )
}

export default TestRouterPage
