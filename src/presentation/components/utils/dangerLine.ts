import { parseColor } from "@components/IconTile/contrast";
import toRgba from "@presentation/theme/constants/utils/rgba";

const LINE_OPACITY = 0.3;

// Spec 185: the soft red line of a danger control (the Delete button of a room row, the confirmation panel): the expense
// color at 30%, so it follows the theme; the border color when the expense color is not a hex.
export function dangerLine(colors: {
  border: string;
  expense: string;
}): string {
  const rgb = parseColor(colors.expense);

  return rgb ? toRgba(rgb, LINE_OPACITY) : colors.border;
}
