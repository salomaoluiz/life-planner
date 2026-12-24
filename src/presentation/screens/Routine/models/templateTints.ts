import { PRESET_TINTS } from "@presentation/constants/templateAppearance";

const WHITE = 255;
// A color that is not one of the five presets (a saved template keeps its routine color) gets 12% of it over white.
const MIX = 0.12;
const HEX = /^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/;

// Spec 184: the background of the 40 px tile of a template (the icon is drawn in the template color on top of it).
export function templateTint(color: string): string {
  const preset = PRESET_TINTS[color.toUpperCase()];

  if (preset) {
    return preset;
  }

  const match = HEX.exec(color);

  if (!match) {
    return color;
  }

  const [, red, green, blue] = match;

  return `#${channel(parseInt(red, 16))}${channel(parseInt(green, 16))}${channel(parseInt(blue, 16))}`;
}

function channel(value: number): string {
  return Math.round(WHITE + (value - WHITE) * MIX)
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
}
