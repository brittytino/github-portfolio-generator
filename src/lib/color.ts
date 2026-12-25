const HEX = /^#[0-9a-f]{6}$/i;

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX.test(value);
}

function toRgb(hex: string) {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
}

/** "#ff8800" -> "32 100% 50%", the format the CSS variables use. */
export function hexToHsl(hex: string) {
  const [r, g, b] = toRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

  let hue = 0;
  if (delta !== 0) {
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
  }

  const degrees = (Math.round(hue * 60) + 360) % 360;
  return `${degrees} ${Math.round(saturation * 100)}% ${Math.round(lightness * 100)}%`;
}

function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Black or white, whichever has the higher WCAG contrast on `hex`. */
export function readableOn(hex: string) {
  const value = luminance(hex);
  return (value + 0.05) / 0.05 >= 1.05 / (value + 0.05) ? "#000000" : "#ffffff";
}

/** `hex` with its hue turned by `degrees`, as an HSL triple. */
export function rotateHue(hex: string, degrees: number) {
  const [hue, ...rest] = hexToHsl(hex).split(" ");
  return [(Number(hue) + degrees) % 360, ...rest].join(" ");
}
