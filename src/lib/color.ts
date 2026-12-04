const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/
const HEX_RADIX = 16

export function isValidHexColor(value: string): boolean {
  return HEX_COLOR_PATTERN.test(value)
}

export function normalizeHexColor(value: string): string {
  return value.trim().toLowerCase()
}

export function hexToRgba(hexColor: string, alpha: number): string {
  const normalizedHex = normalizeHexColor(hexColor)
  if (!isValidHexColor(normalizedHex)) {
    throw new Error(`Invalid 6-digit hex color: ${hexColor}`)
  }

  const red = Number.parseInt(normalizedHex.slice(1, 3), HEX_RADIX)
  const green = Number.parseInt(normalizedHex.slice(3, 5), HEX_RADIX)
  const blue = Number.parseInt(normalizedHex.slice(5, 7), HEX_RADIX)

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}
