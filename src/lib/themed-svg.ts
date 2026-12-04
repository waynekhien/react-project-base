import {
  AUTH_ILLUSTRATION_DARK_COLOR_MAP,
  AUTH_ILLUSTRATION_SOURCE_ACCENT,
} from '../constants/auth.constant.ts'
import { isValidHexColor, normalizeHexColor } from './color.ts'

const HEX_COLOR_TOKEN_PATTERN = /#[0-9a-f]{6}\b/gi
const SVG_DATA_URL_PREFIX = 'data:image/svg+xml;charset=utf-8,'

const svgMarkupCache = new Map<string, string>()
const inFlightSvgRequests = new Map<string, Promise<string>>()
const cacheListeners = new Set<() => void>()

function notifyCacheListeners(): void {
  cacheListeners.forEach((listener) => listener())
}

export function subscribeSvgMarkup(listener: () => void): () => void {
  cacheListeners.add(listener)
  return () => {
    cacheListeners.delete(listener)
  }
}

export function getCachedSvgMarkup(src: string): string | undefined {
  return svgMarkupCache.get(src)
}

export async function loadSvgMarkup(src: string): Promise<string> {
  const cached = svgMarkupCache.get(src)
  if (cached !== undefined) {
    return cached
  }

  const pendingRequest = inFlightSvgRequests.get(src)
  if (pendingRequest) {
    return pendingRequest
  }

  const request = fetch(src)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Failed to fetch SVG asset "${src}" (status ${response.status})`)
      }

      const markup = await response.text()
      svgMarkupCache.set(src, markup)
      notifyCacheListeners()
      return markup
    })
    .finally(() => {
      inFlightSvgRequests.delete(src)
    })

  inFlightSvgRequests.set(src, request)
  return request
}

export function recolorSvgMarkup(
  svgMarkup: string,
  colorPrimary: string,
  isDarkMode: boolean,
): string {
  const normalizedPrimary = normalizeHexColor(colorPrimary)
  const resolvedPrimary = isValidHexColor(normalizedPrimary)
    ? normalizedPrimary
    : AUTH_ILLUSTRATION_SOURCE_ACCENT

  return svgMarkup.replace(HEX_COLOR_TOKEN_PATTERN, (matchedHex) => {
    const lowerHex = matchedHex.toLowerCase()
    if (lowerHex === AUTH_ILLUSTRATION_SOURCE_ACCENT) {
      return resolvedPrimary
    }

    if (isDarkMode) {
      const darkMappedColor = AUTH_ILLUSTRATION_DARK_COLOR_MAP[lowerHex]
      if (darkMappedColor) {
        return darkMappedColor
      }
    }

    return matchedHex
  })
}

export function svgMarkupToDataUrl(svgMarkup: string): string {
  return `${SVG_DATA_URL_PREFIX}${encodeURIComponent(svgMarkup)}`
}
