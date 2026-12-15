import { SearchOutlined } from '@ant-design/icons'
import { Input, Modal } from 'antd'
import type { InputRef } from 'antd'
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  MENU_SEARCH_DIALOG_CONFIG,
  MENU_SEARCH_ITEM_CONFIGS,
} from '../../constants/layout.constant.ts'
import { useAuth } from '../../hooks/auth/use-auth.ts'
import { cn } from '../../lib/cn.ts'
import { canAccessByRbac } from '../../lib/rbac.ts'
import { filterBySearchQuery } from '../../lib/string.ts'
import EmptySearch from '../feedback/empty-search.tsx'

interface MenuSearchDialogProps {
  open: boolean
  onClose: () => void
}

function MenuSearchDialog({ open, onClose }: MenuSearchDialogProps) {
  const { t: translate } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const inputRef = useRef<InputRef>(null)
  const [keyword, setKeyword] = useState('')

  const searchItems = useMemo(
    () =>
      MENU_SEARCH_ITEM_CONFIGS.filter((item) =>
        canAccessByRbac(user, {
          requiredPermissions: item.requiredPermissions,
        }),
      ).map((item) => ({
        path: item.path,
        icon: item.icon,
        title: translate(item.titleKey),
        description: translate(item.descriptionKey),
        category: translate('search.categoryPage'),
        keywords: translate(item.keywordsKey).split(','),
      })),
    [translate, user],
  )

  const filteredItems = useMemo(
    () =>
      filterBySearchQuery(searchItems, keyword, (item) => [
        item.title,
        item.description,
        item.category,
        ...item.keywords,
      ]),
    [keyword, searchItems],
  )

  function handleAfterOpenChange(isOpen: boolean): void {
    if (isOpen) {
      inputRef.current?.focus()
    }
  }

  function handleClose(): void {
    setKeyword('')
    onClose()
  }

  function handleSelectItem(path: string): void {
    handleClose()
    void navigate(path)
  }

  return (
    <Modal
      open={open}
      width={MENU_SEARCH_DIALOG_CONFIG.WIDTH_PX}
      style={{ top: MENU_SEARCH_DIALOG_CONFIG.TOP_OFFSET_PX }}
      closable={false}
      footer={null}
      keyboard
      destroyOnHidden
      mask={{ blur: true, closable: true }}
      classNames={{
        container: 'overflow-hidden rounded-2xl border border-default bg-surface p-0 shadow-xl',
        body: 'p-0',
      }}
      afterOpenChange={handleAfterOpenChange}
      onCancel={handleClose}
    >
      <div className="flex items-center gap-2 border-b border-subtle px-3 py-2">
        <Input
          ref={inputRef}
          size="large"
          variant="borderless"
          allowClear
          value={keyword}
          placeholder={translate('search.dialogPlaceholder')}
          aria-label={translate('search.dialogPlaceholder')}
          prefix={<SearchOutlined className="mr-1 text-lg text-foreground-subtle" />}
          className="outline-0 outline-none focus-within:outline-none"
          onChange={(event) => setKeyword(event.target.value)}
        />

        <button
          type="button"
          aria-label={translate('search.closeAriaLabel')}
          onClick={handleClose}
          className="shrink-0 cursor-pointer rounded-md border border-default bg-surface-subtle px-2 py-1 font-mono text-xs font-medium leading-none text-foreground-muted hover:border-strong hover:text-heading"
        >
          {translate('search.closeKey')}
        </button>
      </div>

      <div className="max-h-[min(420px,65vh)] overflow-y-auto p-3">
        {filteredItems.length === 0 ? (
          <EmptySearch />
        ) : (
          <div className="space-y-1">
            <div className="px-2.5 pt-0.5 pb-1.5 text-[11px] font-semibold tracking-wider text-foreground-subtle uppercase">
              {translate('search.sectionPages')}
            </div>

            {filteredItems.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleSelectItem(item.path)}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-3.5 rounded-xl border-0 px-2.5 py-2.5 text-left transition-colors hover:bg-surface-hover',
                  pathname === item.path ? 'bg-surface-subtle' : 'bg-transparent',
                )}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-base text-primary-foreground shadow-xs">
                  {item.icon}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-heading">
                    {item.title}
                  </span>
                  <span className="block truncate text-xs text-foreground-muted">
                    {item.description}
                  </span>
                </span>

                <span className="shrink-0 text-xs font-medium text-foreground-subtle">
                  {item.category}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}

export default MenuSearchDialog
