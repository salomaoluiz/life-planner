import { parseColor } from "@components/IconTile/contrast";
import { roomTint } from "@domain/services/routine/roomTint";
import toRgba from "@presentation/theme/constants/utils/rgba";

const DARK_TINT = 0.16;

// Spec 185: the background of a room tile or badge. Light: the exact tint of the artboards (`roomTint`); dark: the room color at
// 16%, as the other tiles of the kit, so a pastel patch never lights the dark surface.
export function roomTintFor(color: string, isDark: boolean): string {
  if (!isDark) {
    return roomTint(color);
  }

  const rgb = parseColor(color);

  return rgb ? toRgba(rgb, DARK_TINT) : color;
}
