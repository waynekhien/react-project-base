import { PageContainer } from '@ant-design/pro-components'
import PageInDevelopment from '../../components/feedback/page-in-development.tsx'
import { ROUTE_TITLES } from '../../constants/routes.constant.ts'

function HomePage() {
  return (
    <PageContainer title={ROUTE_TITLES.HOME}>
      <PageInDevelopment />
    </PageContainer>
  )
}

export default HomePage
