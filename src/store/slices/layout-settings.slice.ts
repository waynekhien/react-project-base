import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { DEFAULT_LAYOUT_SETTINGS } from '../../constants/layout-settings.constant.ts'
import { isValidHexColor, normalizeHexColor } from '../../lib/color.ts'
import type {
  LayoutMode,
  LayoutSettings,
  NavThemeMode,
  ToastPlacement,
} from '../../types/layout-settings.type.ts'

const initialState: LayoutSettings = { ...DEFAULT_LAYOUT_SETTINGS }

const layoutSettingsSlice = createSlice({
  name: 'layoutSettings',
  initialState,
  reducers: {
    layoutModeChanged: (state, action: PayloadAction<LayoutMode>) => {
      state.layoutMode = action.payload
    },
    navThemeChanged: (state, action: PayloadAction<NavThemeMode>) => {
      state.navTheme = action.payload
    },
    colorPrimaryChanged: (state, action: PayloadAction<string>) => {
      const normalizedColor = normalizeHexColor(action.payload)
      if (!isValidHexColor(normalizedColor)) {
        return
      }
      state.colorPrimary = normalizedColor
    },
    toastPlacementChanged: (state, action: PayloadAction<ToastPlacement>) => {
      state.toastPlacement = action.payload
    },
    layoutSettingsReset: () => ({ ...DEFAULT_LAYOUT_SETTINGS }),
  },
})

export const {
  layoutModeChanged,
  navThemeChanged,
  colorPrimaryChanged,
  toastPlacementChanged,
  layoutSettingsReset,
} = layoutSettingsSlice.actions

export default layoutSettingsSlice.reducer
