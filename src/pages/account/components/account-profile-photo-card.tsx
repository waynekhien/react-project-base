import { DeleteFilled, UploadOutlined } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { Avatar, Button } from 'antd'
import { ACCOUNT_PROFILE_PHOTO_COPY } from '../../../constants/account.constant.ts'
import { getAvatarInitials } from '../../../lib/avatar.ts'
import type { UserProfile } from '../../../types/auth.type.ts'

const PROFILE_AVATAR_SIZE_PX = 104

interface AccountProfilePhotoCardProps {
  user: UserProfile
  onActionClick: () => void
}

function AccountProfilePhotoCard({ user, onActionClick }: AccountProfilePhotoCardProps) {
  const avatarText = getAvatarInitials(user.name) || getAvatarInitials(user.email)

  return (
    <ProCard variant="outlined" className="shadow-sm">
      <div>
        <h2 className="m-0 text-base font-semibold leading-6 text-heading">
          {ACCOUNT_PROFILE_PHOTO_COPY.TITLE}
        </h2>
        <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
          {ACCOUNT_PROFILE_PHOTO_COPY.SUBTITLE}
        </p>
      </div>

      <div className="mt-6 flex flex-col items-center">
        <Avatar
          size={PROFILE_AVATAR_SIZE_PX}
          className="bg-primary text-primary-foreground ring-4 ring-surface-subtle shadow-xs"
        >
          <span className="text-4xl font-semibold leading-none">{avatarText}</span>
        </Avatar>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            type="primary"
            htmlType="button"
            icon={<UploadOutlined />}
            onClick={onActionClick}
          >
            {ACCOUNT_PROFILE_PHOTO_COPY.UPLOAD_BUTTON}
          </Button>
          <Button htmlType="button" icon={<DeleteFilled />} onClick={onActionClick}>
            {ACCOUNT_PROFILE_PHOTO_COPY.REMOVE_BUTTON}
          </Button>
        </div>
      </div>
    </ProCard>
  )
}

export default AccountProfilePhotoCard
