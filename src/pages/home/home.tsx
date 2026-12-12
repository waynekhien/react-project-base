import { PageContainer } from '@ant-design/pro-components'
import { useTranslation } from 'react-i18next'
import PageInDevelopment from '../../components/feedback/page-in-development.tsx'
import { ROUTE_TITLE_KEYS } from '../../constants/routes.constant.ts'

function HomePage() {
  const { t: translate } = useTranslation()

  return (
    <PageContainer title={translate(ROUTE_TITLE_KEYS.HOME)}>
      <PageInDevelopment />
    </PageContainer>
  )
}

export default HomePage
