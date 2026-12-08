import { PageContainer } from '@ant-design/pro-components'
import PageInDevelopment from '../../components/page-in-development.tsx'
import { ROUTE_TITLES } from '../../constants/routes.constant.ts'

function AccountPage() {
  return (
    <PageContainer title={ROUTE_TITLES.ACCOUNT}>
      <PageInDevelopment />
    </PageContainer>
  )
}

export default AccountPage
