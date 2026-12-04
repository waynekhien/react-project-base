import { CheckOutlined } from '@ant-design/icons'
import { ColorPicker, Typography } from 'antd'
import { PRIMARY_COLOR_PRESETS } from '../../../constants/layout-settings.constant.ts'
import { normalizeHexColor } from '../../../lib/color.ts'
import { useAppDispatch, useAppSelector } from '../../../store/hooks.ts'
import { colorPrimaryChanged } from '../../../store/slices/layout-settings.slice.ts'

function PrimaryColorSelector() {
  const dispatch = useAppDispatch()
  const colorPrimary = useAppSelector((state) => state.layoutSettings.colorPrimary)
  const normalizedActiveColor = normalizeHexColor(colorPrimary)

  return (
    <div className="space-y-3">
      <div>
        <Typography.Text strong className="block text-sm">
          Màu chủ đạo
        </Typography.Text>
        <Typography.Text type="secondary" className="text-xs">
          Áp dụng cho nút bấm, liên kết, công tắc và mục menu đang chọn.
        </Typography.Text>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {PRIMARY_COLOR_PRESETS.map((preset) => (
          <button
            key={preset.value}
            type="button"
            aria-label={`Chọn màu chủ đạo ${preset.label}`}
            aria-pressed={normalizedActiveColor === normalizeHexColor(preset.value)}
            title={preset.label}
            style={{ backgroundColor: preset.value }}
            onClick={() => dispatch(colorPrimaryChanged(preset.value))}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-xs text-primary-foreground shadow-xs transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {normalizedActiveColor === normalizeHexColor(preset.value) && <CheckOutlined />}
          </button>
        ))}

        <div className="flex items-center gap-2 pl-1">
          <ColorPicker
            value={colorPrimary}
            disabledFormat
            disabledAlpha
            showText
            onChange={(color) => dispatch(colorPrimaryChanged(color.toHexString()))}
          />
        </div>
      </div>
    </div>
  )
}

export default PrimaryColorSelector
