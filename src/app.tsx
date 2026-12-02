import { RocketOutlined } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { Button, Typography } from 'antd'

function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <ProCard
        title="React + Vite + Ant Design + ProComponents"
        variant="outlined"
        className="max-w-lg shadow-sm"
      >
        <Typography.Paragraph className="mb-4 text-slate-600">
          Base project đã sẵn sàng với React 19, Tailwind CSS v4, Ant Design v6, ProComponents v3 và
          font Montserrat.
        </Typography.Paragraph>
        <Button type="primary" icon={<RocketOutlined />}>
          Sẵn sàng phát triển
        </Button>
      </ProCard>
    </main>
  )
}

export default App
