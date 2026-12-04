const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/
const HEX_RADIX = 16
const MAX_RGB_CHANNEL = 255
const HEX_CHANNEL_LENGTH = 2

interface RgbColor {
  red: number
  green: number
  blue: number
}

export function isValidHexColor(value: string): boolean {
  return HEX_COLOR_PATTERN.test(value)
}

export function normalizeHexColor(value: string): string {
  return value.trim().toLowerCase()
}

function parseHexToRgb(hexColor: string): RgbColor {
  const normalizedHex = normalizeHexColor(hexColor)
  if (!isValidHexColor(normalizedHex)) {
    throw new Error(`Invalid 6-digit hex color: ${hexColor}`)
  }

  return {
    red: Number.parseInt(normalizedHex.slice(1, 3), HEX_RADIX),
    green: Number.parseInt(normalizedHex.slice(3, 5), HEX_RADIX),
    blue: Number.parseInt(normalizedHex.slice(5, 7), HEX_RADIX),
  }
}

function formatRgbChannel(channel: number): string {
  const clamped = Math.max(0, Math.min(MAX_RGB_CHANNEL, Math.round(channel)))
  return clamped.toString(HEX_RADIX).padStart(HEX_CHANNEL_LENGTH, '0')
}

export function hexToRgba(hexColor: string, alpha: number): string {
  const { red, green, blue } = parseHexToRgb(hexColor)
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

export function mixHexColors(baseHex: string, targetHex: string, baseWeight: number): string {
  const baseRgb = parseHexToRgb(baseHex)
  const targetRgb = parseHexToRgb(targetHex)
  const clampedWeight = Math.max(0, Math.min(1, baseWeight))
  const targetWeight = 1 - clampedWeight

  const red = formatRgbChannel(baseRgb.red * clampedWeight + targetRgb.red * targetWeight)
  const green = formatRgbChannel(baseRgb.green * clampedWeight + targetRgb.green * targetWeight)
  const blue = formatRgbChannel(baseRgb.blue * clampedWeight + targetRgb.blue * targetWeight)

  return `#${red}${green}${blue}`
}
