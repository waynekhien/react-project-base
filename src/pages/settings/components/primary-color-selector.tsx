import { CheckOutlined } from '@ant-design/icons'
import { ColorPicker, Tooltip } from 'antd'
import {
  PRIMARY_COLOR_PRESETS,
  SETTINGS_PAGE_COPY,
} from '../../../constants/layout-settings.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { normalizeHexColor } from '../../../lib/color.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { colorPrimaryChanged } from '../../../store/slices/layout-settings.slice.ts'

function PrimaryColorSelector() {
  const dispatch = useAppDispatch()
  const colorPrimary = useAppSelector((state) => state.layoutSettings.colorPrimary)
  const normalizedActiveColor = normalizeHexColor(colorPrimary)
  const activePreset = PRIMARY_COLOR_PRESETS.find(
    (preset) => normalizeHexColor(preset.value) === normalizedActiveColor,
  )

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex flex-col gap-3.5">
        <div>
          <h3 className="m-0 text-sm font-semibold leading-5 text-heading">
            {SETTINGS_PAGE_COPY.PRIMARY_COLOR_TITLE}
          </h3>
          <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
            {SETTINGS_PAGE_COPY.PRIMARY_COLOR_SUBTITLE}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {PRIMARY_COLOR_PRESETS.map((preset) => (
            <Tooltip
              key={preset.value}
              color={preset.value}
              title={`${preset.label} (${preset.value.toUpperCase()})`}
            >
              <button
                type="button"
                aria-label={`${SETTINGS_PAGE_COPY.PRIMARY_COLOR_ARIA_PREFIX} ${preset.label}`}
                aria-pressed={normalizedActiveColor === normalizeHexColor(preset.value)}
                style={{ backgroundColor: preset.value }}
                onClick={() => dispatch(colorPrimaryChanged(preset.value))}
                className={cn(
                  'flex size-8 cursor-pointer items-center justify-center rounded-full text-xs text-primary-foreground shadow-xs transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                  normalizedActiveColor === normalizeHexColor(preset.value) &&
                    'ring-2 ring-primary ring-offset-2 ring-offset-surface',
                )}
              >
                {normalizedActiveColor === normalizeHexColor(preset.value) && <CheckOutlined />}
              </button>
            </Tooltip>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-subtle bg-surface-subtle/70 px-3 py-2">
        <div className="min-w-0">
          <span className="block text-[11px] leading-4 text-foreground-muted">
            {SETTINGS_PAGE_COPY.PRIMARY_COLOR_ACTIVE_LABEL}
          </span>
          <span className="block truncate text-xs font-semibold leading-4 text-heading">
            {activePreset?.label ?? SETTINGS_PAGE_COPY.PRIMARY_COLOR_CUSTOM_LABEL}
          </span>
        </div>

        <ColorPicker
          size="small"
          value={colorPrimary}
          disabledFormat
          disabledAlpha
          showText
          onChange={(color) => dispatch(colorPrimaryChanged(color.toHexString()))}
        />
      </div>
    </div>
  )
}

export default PrimaryColorSelector
