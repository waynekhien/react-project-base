import { Spin } from 'antd'

function PageLoading() {
  return (
    <div className="flex min-h-[50vh] w-full items-center justify-center p-6">
      <Spin size="large" />
    </div>
  )
}

export default PageLoading
