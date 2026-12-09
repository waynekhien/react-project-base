import { useSyncExternalStore } from 'react'
import {
  getSystemNavTheme,
  resolveNavTheme,
  subscribeSystemNavTheme,
} from '../../lib/system-theme.ts'
import { useAppSelector } from '../../store/hooks.ts'
import { NavThemeMode } from '../../types/layout-settings.type.ts'
import type { ResolvedNavTheme } from '../../types/layout-settings.type.ts'

function getServerSystemTheme(): ResolvedNavTheme {
  return NavThemeMode.LIGHT
}

export function useResolvedNavTheme(): ResolvedNavTheme {
  const navTheme = useAppSelector((state) => state.layoutSettings.navTheme)
  const systemTheme = useSyncExternalStore(
    subscribeSystemNavTheme,
    getSystemNavTheme,
    getServerSystemTheme,
  )

  return resolveNavTheme(navTheme, systemTheme)
}
