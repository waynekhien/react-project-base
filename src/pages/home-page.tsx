import { ArrowRightOutlined, RocketOutlined } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { Button, Space, Typography } from 'antd'
import { Link } from 'react-router-dom'
import { ROUTES } from '../constants/routes.constant.ts'

function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <ProCard
        title="React + Vite + Ant Design + ProComponents"
        variant="outlined"
        className="max-w-lg shadow-sm"
      >
        <Typography.Paragraph className="mb-4 text-slate-600">
          Base project đã sẵn sàng với React 19, Tailwind CSS v4, Ant Design v6, ProComponents v3,
          Redux Toolkit, TanStack Query, React Router và font Montserrat.
        </Typography.Paragraph>
        <Space>
          <Link to={ROUTES.TEST_ROUTER}>
            <Button type="primary" icon={<ArrowRightOutlined />}>
              Đi tới trang test Router
            </Button>
          </Link>
          <Button icon={<RocketOutlined />}>Sẵn sàng phát triển</Button>
        </Space>
      </ProCard>
    </main>
  )
}

export default HomePage
