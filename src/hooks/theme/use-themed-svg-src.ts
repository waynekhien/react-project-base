import { useEffect, useMemo, useSyncExternalStore } from 'react'
import {
  getCachedSvgMarkup,
  loadSvgMarkup,
  recolorSvgMarkup,
  subscribeSvgMarkup,
  svgMarkupToDataUrl,
} from '../../lib/themed-svg.ts'
import { useAppSelector } from '../../store/hooks.ts'
import { NavThemeMode } from '../../types/layout-settings.type.ts'
import { useResolvedNavTheme } from './use-resolved-nav-theme.ts'

export function useThemedSvgSrc(src: string): string {
  const colorPrimary = useAppSelector((state) => state.layoutSettings.colorPrimary)
  const resolvedNavTheme = useResolvedNavTheme()
  const isDarkMode = resolvedNavTheme === NavThemeMode.REAL_DARK

  const rawSvgMarkup = useSyncExternalStore(
    subscribeSvgMarkup,
    () => getCachedSvgMarkup(src),
    () => undefined,
  )

  useEffect(() => {
    if (rawSvgMarkup !== undefined) {
      return
    }

    loadSvgMarkup(src).catch((error: unknown) => {
      console.error(`[themed-svg] Failed to load SVG "${src}":`, error)
      throw error
    })
  }, [src, rawSvgMarkup])

  return useMemo(() => {
    if (!rawSvgMarkup) {
      return src
    }

    const themedMarkup = recolorSvgMarkup(rawSvgMarkup, colorPrimary, isDarkMode)
    return svgMarkupToDataUrl(themedMarkup)
  }, [rawSvgMarkup, src, colorPrimary, isDarkMode])
}
