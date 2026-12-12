import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { DEFAULT_LAYOUT_SETTINGS } from '../../constants/layout-settings.constant.ts'
import { clearLayoutSettings, saveLayoutSettings } from '../../lib/layout-settings-storage.ts'
import type { LayoutSettings } from '../../types/layout-settings.type.ts'
import {
  colorPrimaryChanged,
  layoutModeChanged,
  layoutSettingsReset,
  localeChanged,
  navThemeChanged,
  toastPlacementChanged,
} from '../slices/layout-settings.slice.ts'

interface LayoutSettingsStateSlice {
  layoutSettings: LayoutSettings
}

const layoutSettingsMiddleware = createListenerMiddleware<LayoutSettingsStateSlice>()

layoutSettingsMiddleware.startListening({
  matcher: isAnyOf(
    layoutModeChanged,
    navThemeChanged,
    colorPrimaryChanged,
    toastPlacementChanged,
    localeChanged,
  ),
  effect: (_action, listenerApi) => {
    saveLayoutSettings(listenerApi.getState().layoutSettings)
  },
})

layoutSettingsMiddleware.startListening({
  actionCreator: layoutSettingsReset,
  effect: (_action, listenerApi) => {
    const nextSettings = listenerApi.getState().layoutSettings
    if (nextSettings.locale === DEFAULT_LAYOUT_SETTINGS.locale) {
      clearLayoutSettings()
      return
    }

    saveLayoutSettings(nextSettings)
  },
})

export default layoutSettingsMiddleware
