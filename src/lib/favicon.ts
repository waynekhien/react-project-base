import {
  BRAND_LOGO_FAVICON_PATH,
  BRAND_LOGO_SHADE_CONFIG,
  BRAND_LOGO_SVG,
} from '../constants/brand-logo.constant.ts'
import { DEFAULT_PRIMARY_COLOR } from '../constants/layout-settings.constant.ts'
import { isValidHexColor, mixHexColors, normalizeHexColor } from './color.ts'

const FAVICON_LINK_SELECTOR = 'link[rel="icon"]'
const SVG_MIME_TYPE = 'image/svg+xml'
const SVG_DATA_URL_PREFIX = `data:${SVG_MIME_TYPE};charset=utf-8,`

export function createBrandLogoSvgMarkup(colorPrimary: string): string {
  const normalizedPrimary = normalizeHexColor(colorPrimary)
  const lightShade = mixHexColors(
    normalizedPrimary,
    BRAND_LOGO_SHADE_CONFIG.WHITE_HEX,
    BRAND_LOGO_SHADE_CONFIG.LIGHT_BASE_WEIGHT,
  )
  const deepShade = mixHexColors(
    normalizedPrimary,
    BRAND_LOGO_SHADE_CONFIG.BLACK_HEX,
    BRAND_LOGO_SHADE_CONFIG.DEEP_BASE_WEIGHT,
  )

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BRAND_LOGO_SVG.VIEW_BOX}" fill="none">`,
    '<defs>',
    '<linearGradient id="shield-left" x1="6" y1="4" x2="18" y2="32" gradientUnits="userSpaceOnUse">',
    `<stop offset="0%" stop-color="${lightShade}" />`,
    `<stop offset="100%" stop-color="${normalizedPrimary}" />`,
    '</linearGradient>',
    '<linearGradient id="shield-right" x1="18" y1="4" x2="30" y2="32" gradientUnits="userSpaceOnUse">',
    `<stop offset="0%" stop-color="${normalizedPrimary}" />`,
    `<stop offset="100%" stop-color="${deepShade}" />`,
    '</linearGradient>',
    '</defs>',
    `<path d="${BRAND_LOGO_SVG.SHIELD_BASE_PATH}" fill="${normalizedPrimary}" />`,
    `<path d="${BRAND_LOGO_SVG.SHIELD_LEFT_PATH}" fill="url(#shield-left)" />`,
    `<path d="${BRAND_LOGO_SVG.SHIELD_RIGHT_PATH}" fill="url(#shield-right)" />`,
    `<path d="${BRAND_LOGO_SVG.CHECKMARK_PATH}" stroke="${BRAND_LOGO_SHADE_CONFIG.WHITE_HEX}" stroke-width="${BRAND_LOGO_SVG.CHECKMARK_STROKE_WIDTH}" stroke-linecap="round" stroke-linejoin="round" />`,
    '</svg>',
  ].join('')
}

function getOrCreateFaviconLinkElement(): HTMLLinkElement {
  const existingLink = document.head.querySelector<HTMLLinkElement>(FAVICON_LINK_SELECTOR)
  if (existingLink) {
    return existingLink
  }

  const linkElement = document.createElement('link')
  linkElement.rel = 'icon'
  linkElement.type = SVG_MIME_TYPE
  document.head.append(linkElement)
  return linkElement
}

export function syncDocumentFavicon(colorPrimary: string): void {
  const normalizedColor = normalizeHexColor(colorPrimary)
  if (!isValidHexColor(normalizedColor)) {
    return
  }

  const faviconLink = getOrCreateFaviconLinkElement()
  const isDefaultColor = normalizedColor === normalizeHexColor(DEFAULT_PRIMARY_COLOR)

  if (isDefaultColor) {
    if (faviconLink.getAttribute('href') !== BRAND_LOGO_FAVICON_PATH) {
      faviconLink.type = SVG_MIME_TYPE
      faviconLink.setAttribute('href', BRAND_LOGO_FAVICON_PATH)
    }
    return
  }

  const svgMarkup = createBrandLogoSvgMarkup(normalizedColor)
  faviconLink.type = SVG_MIME_TYPE
  faviconLink.href = `${SVG_DATA_URL_PREFIX}${encodeURIComponent(svgMarkup)}`
}
