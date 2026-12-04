import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { clearLayoutSettings, saveLayoutSettings } from '../../lib/layout-settings-storage.ts'
import type { LayoutSettings } from '../../types/layout-settings.type.ts'
import {
  colorPrimaryChanged,
  layoutModeChanged,
  layoutSettingsReset,
  navThemeChanged,
  toastPlacementChanged,
} from '../slices/layout-settings.slice.ts'

interface LayoutSettingsStateSlice {
  layoutSettings: LayoutSettings
}

const layoutSettingsMiddleware = createListenerMiddleware<LayoutSettingsStateSlice>()

layoutSettingsMiddleware.startListening({
  matcher: isAnyOf(layoutModeChanged, navThemeChanged, colorPrimaryChanged, toastPlacementChanged),
  effect: (_action, listenerApi) => {
    saveLayoutSettings(listenerApi.getState().layoutSettings)
  },
})

layoutSettingsMiddleware.startListening({
  actionCreator: layoutSettingsReset,
  effect: () => {
    clearLayoutSettings()
  },
})

export default layoutSettingsMiddleware
