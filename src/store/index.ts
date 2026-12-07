import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { hasStoredTokens } from '../lib/auth-token.ts'
import { loadLayoutSettings } from '../lib/layout-settings-storage.ts'
import layoutSettingsMiddleware from './middleware/layout-settings.middleware.ts'
import authReducer from './slices/auth.slice.ts'
import layoutSettingsReducer from './slices/layout-settings.slice.ts'
import uiReducer from './slices/ui.slice.ts'

const rootReducer = combineReducers({
  auth: authReducer,
  ui: uiReducer,
  layoutSettings: layoutSettingsReducer,
})

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: {
    auth: {
      isAuthenticated: hasStoredTokens(),
    },
    layoutSettings: loadLayoutSettings(),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(layoutSettingsMiddleware.middleware),
})

export type RootState = ReturnType<typeof rootReducer>
export type AppDispatch = typeof store.dispatch
