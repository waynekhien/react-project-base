import { cn } from '../../../lib/cn.ts'
import { NavThemeMode } from '../../../types/layout-settings.type.ts'

interface NavThemePreviewProps {
  mode: NavThemeMode
}

function NavThemePreview({ mode }: NavThemePreviewProps) {
  if (mode === NavThemeMode.SYSTEM) {
    return (
      <div className="grid h-20 w-full grid-cols-2 overflow-hidden rounded-lg border border-subtle">
        <div className="light flex h-full flex-col border-r border-default bg-surface-muted">
          <div className="flex h-3.5 items-center gap-1 border-b border-subtle bg-surface px-1.5">
            <span className="size-1 rounded-full bg-skeleton" />
            <span className="h-1 w-4 rounded-xs bg-skeleton" />
          </div>
          <div className="flex flex-1">
            <div className="w-5 space-y-1 border-r border-subtle bg-surface p-1">
              <div className="h-1.5 w-full rounded-xs bg-primary" />
              <div className="h-1.5 w-3/4 rounded-xs bg-skeleton" />
            </div>
            <div className="flex-1 p-1.5">
              <div className="h-full w-full space-y-1 rounded-xs border border-subtle bg-surface p-1">
                <div className="h-1 w-3/4 rounded-xs bg-skeleton" />
                <div className="h-1 w-1/2 rounded-xs bg-skeleton/60" />
              </div>
            </div>
          </div>
        </div>

        <div className="dark flex h-full flex-col bg-surface-muted">
          <div className="flex h-3.5 items-center gap-1 border-b border-subtle bg-surface px-1.5">
            <span className="size-1 rounded-full bg-skeleton" />
            <span className="h-1 w-4 rounded-xs bg-skeleton" />
          </div>
          <div className="flex flex-1">
            <div className="w-5 space-y-1 border-r border-subtle bg-surface p-1">
              <div className="h-1.5 w-full rounded-xs bg-primary" />
              <div className="h-1.5 w-3/4 rounded-xs bg-skeleton" />
            </div>
            <div className="flex-1 p-1.5">
              <div className="h-full w-full space-y-1 rounded-xs border border-subtle bg-surface p-1">
                <div className="h-1 w-3/4 rounded-xs bg-skeleton" />
                <div className="h-1 w-1/2 rounded-xs bg-skeleton/60" />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex h-20 w-full flex-col overflow-hidden rounded-lg border border-subtle bg-surface-muted',
        mode === NavThemeMode.REAL_DARK ? 'dark' : 'light',
      )}
    >
      <div className="flex h-3.5 items-center gap-1 border-b border-subtle bg-surface px-2">
        <span className="size-1 rounded-full bg-skeleton" />
        <span className="size-1 rounded-full bg-skeleton" />
        <span className="ml-1 h-1 w-7 rounded-xs bg-skeleton" />
      </div>
      <div className="flex flex-1">
        <div className="w-8 space-y-1.5 border-r border-subtle bg-surface p-1.5">
          <div className="h-1.5 w-full rounded-xs bg-primary" />
          <div className="h-1.5 w-4/5 rounded-xs bg-skeleton" />
          <div className="h-1.5 w-3/5 rounded-xs bg-skeleton/70" />
        </div>
        <div className="flex-1 p-2">
          <div className="h-full w-full space-y-1.5 rounded-xs border border-subtle bg-surface p-1.5">
            <div className="h-1.5 w-2/3 rounded-xs bg-skeleton" />
            <div className="h-1 w-1/2 rounded-xs bg-skeleton/60" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default NavThemePreview
