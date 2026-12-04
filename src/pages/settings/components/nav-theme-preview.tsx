import { CheckOutlined } from '@ant-design/icons'
import { cn } from '../../../lib/cn.ts'
import { NavThemeMode } from '../../../types/layout-settings.type.ts'

interface NavThemePreviewProps {
  mode: NavThemeMode
  selected: boolean
}

function NavThemePreview({ mode, selected }: NavThemePreviewProps) {
  if (mode === NavThemeMode.SYSTEM) {
    return (
      <div className="relative grid h-16 w-full grid-cols-2 overflow-hidden rounded-md border border-default">
        <div className="light h-full border-r border-default bg-surface-muted">
          <div className="h-3.5 w-full border-b border-subtle bg-surface" />
          <div className="flex h-[calc(100%-0.875rem)]">
            <div className="w-6 border-r border-subtle bg-surface p-1">
              <div className="mb-1 h-1.5 w-full rounded-xs bg-primary" />
              <div className="h-1.5 w-4/5 rounded-xs bg-skeleton" />
            </div>
            <div className="flex-1 p-1.5">
              <div className="h-full w-full rounded-xs border border-subtle bg-surface" />
            </div>
          </div>
        </div>

        <div className="dark h-full bg-surface-muted">
          <div className="h-3.5 w-full border-b border-subtle bg-surface" />
          <div className="flex h-[calc(100%-0.875rem)]">
            <div className="w-6 border-r border-subtle bg-surface p-1">
              <div className="mb-1 h-1.5 w-full rounded-xs bg-primary" />
              <div className="h-1.5 w-4/5 rounded-xs bg-skeleton" />
            </div>
            <div className="flex-1 p-1.5">
              <div className="h-full w-full rounded-xs border border-subtle bg-surface" />
            </div>
          </div>
        </div>

        {selected && (
          <span className="absolute right-1.5 bottom-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground shadow-xs">
            <CheckOutlined />
          </span>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'relative h-16 w-full overflow-hidden rounded-md border border-default bg-surface-muted',
        mode === NavThemeMode.REAL_DARK ? 'dark' : 'light',
      )}
    >
      <div className="h-3.5 w-full border-b border-subtle bg-surface" />
      <div className="flex h-[calc(100%-0.875rem)]">
        <div className="w-8 border-r border-subtle bg-surface p-1.5">
          <div className="mb-1 h-1.5 w-full rounded-xs bg-primary" />
          <div className="h-1.5 w-4/5 rounded-xs bg-skeleton" />
        </div>
        <div className="flex-1 p-2">
          <div className="h-full w-full rounded-xs border border-subtle bg-surface" />
        </div>
      </div>

      {selected && (
        <span className="absolute right-1.5 bottom-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground shadow-xs">
          <CheckOutlined />
        </span>
      )}
    </div>
  )
}

export default NavThemePreview
