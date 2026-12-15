import { SafetyCertificateFilled, TagFilled } from '@ant-design/icons'
import { Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'

export interface RoleTypeBadgeProps {
  isSystem: boolean
}

function RoleTypeBadge({ isSystem }: RoleTypeBadgeProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.ROLES)

  return (
    <Tag
      icon={isSystem ? <SafetyCertificateFilled /> : <TagFilled />}
      color={isSystem ? 'processing' : 'default'}
      className="m-0 inline-flex items-center gap-1 font-medium"
    >
      {isSystem ? translate('types.system') : translate('types.custom')}
    </Tag>
  )
}

export default RoleTypeBadge
