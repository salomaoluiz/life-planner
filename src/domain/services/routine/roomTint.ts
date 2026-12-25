// Spec 185 (Visual spec): the tile and badge background of a room. The seven seed colors have their exact tint; any other
// color is 10% of the color over white (`mix(color, white, 0.9)`).
const SEED_TINTS: Record<string, string> = {
  "#0E7490": "#E0F5F9",
  "#6D28D9": "#F1EAFE",
  "#15803D": "#E5F6EA",
  "#047857": "#E3F5EE",
  "#475467": "#EEF0F3",
  "#B42318": "#FEECEB",
  "#C2410C": "#FFEDE0",
};
// The neutral color of "no room" and its tint.
export const NO_ROOM_COLOR = "#475467";
const WHITE = 255;
const COLOR_SHARE = 0.1;
const HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

export function roomTint(color: string): string {
  const seed = SEED_TINTS[color.toUpperCase()];

  if (seed !== undefined) {
    return seed;
  }

  const match = HEX.exec(color);

  if (match === null) {
    return SEED_TINTS[NO_ROOM_COLOR];
  }

  const channels = [match[1], match[2], match[3]].map((hex) => {
    const value = parseInt(hex, 16);

    return Math.round(value * COLOR_SHARE + WHITE * (1 - COLOR_SHARE))
      .toString(16)
      .padStart(2, "0");
  });

  return `#${channels.join("").toUpperCase()}`;
}
