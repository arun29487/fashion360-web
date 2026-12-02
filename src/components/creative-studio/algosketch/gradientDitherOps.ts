import { GarmentShape } from "./sketchTypes";

export type GradientBlendMode = "CLASSIC" | "PERCEPTUAL";

export interface GradientDitherConfig {
  startHex: string;
  endHex: string;
  angleDeg: number;
  blendMode: GradientBlendMode;
  ditherStrengthPct: number;
  noiseSeed: number;
}

export interface DitherSwatchStop {
  offsetPct: number;
  hex: string;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) {
    return { r: 30, g: 58, b: 138 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => clampByte(v).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function srgbToLinear(channel: number): number {
  const c = Math.max(0, Math.min(255, channel)) / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(linear: number): number {
  const c = Math.max(0, Math.min(1, linear));
  const encoded = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return clampByte(encoded * 255);
}

function orderedBayer2x2(x: number, y: number): number {
  const matrix = [
    [0, 2],
    [3, 1],
  ];
  return (matrix[y & 1][x & 1] + 0.5) / 4 - 0.5;
}

export function interpolateGradientColor(
  startHex: string,
  endHex: string,
  t: number,
  blendMode: GradientBlendMode,
  ditherStrengthPct = 0,
  stepIndex = 0,
  noiseSeed = 1
): string {
  const clampedT = Math.max(0, Math.min(1, t));
  const a = hexToRgb(startHex);
  const b = hexToRgb(endHex);

  const ditherAmplitude =
    (Math.max(0, Math.min(25, ditherStrengthPct)) / 100) *
    24 *
    orderedBayer2x2(stepIndex + noiseSeed, stepIndex * 3 + noiseSeed);

  if (blendMode === "PERCEPTUAL") {
    const lr =
      srgbToLinear(a.r) + (srgbToLinear(b.r) - srgbToLinear(a.r)) * clampedT;
    const lg =
      srgbToLinear(a.g) + (srgbToLinear(b.g) - srgbToLinear(a.g)) * clampedT;
    const lb =
      srgbToLinear(a.b) + (srgbToLinear(b.b) - srgbToLinear(a.b)) * clampedT;

    return rgbToHex(
      linearToSrgb(lr) + ditherAmplitude,
      linearToSrgb(lg) + ditherAmplitude,
      linearToSrgb(lb) + ditherAmplitude
    );
  }

  return rgbToHex(
    a.r + (b.r - a.r) * clampedT + ditherAmplitude,
    a.g + (b.g - a.g) * clampedT + ditherAmplitude,
    a.b + (b.b - a.b) * clampedT + ditherAmplitude
  );
}

export function buildDitheredGradientStops(
  config: GradientDitherConfig,
  steps = 8
): DitherSwatchStop[] {
  const count = Math.max(2, Math.min(24, Math.round(steps || 8)));
  return Array.from({ length: count }, (_, idx) => {
    const t = count === 1 ? 0 : idx / (count - 1);
    return {
      offsetPct: Math.round(t * 100),
      hex: interpolateGradientColor(
        config.startHex,
        config.endHex,
        t,
        config.blendMode,
        config.ditherStrengthPct,
        idx,
        config.noiseSeed
      ),
    };
  });
}

export function applyPerceptualDitherFill(
  shape: GarmentShape,
  config: GradientDitherConfig
): GarmentShape {
  const midHex = interpolateGradientColor(
    config.startHex,
    config.endHex,
    0.5,
    config.blendMode,
    config.ditherStrengthPct,
    4,
    config.noiseSeed
  );
  return {
    ...shape,
    fill: midHex,
  };
}
