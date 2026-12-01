export interface PlaceTooltipParams {
  anchor?: Rect;
  bubble: Size;
  gap: number;
  margin: number;
  viewport: Size;
}

export interface Rect {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

export interface Size {
  height: number;
  width: number;
}

export interface TooltipPlacement {
  arrowX: number;
  left: number;
  side: "above" | "below";
  top: number;
}

// Distance of the arrow from the bubble corners.
const ARROW_INSET = 10;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

function isUsable(anchor: Rect | undefined, viewport: Size): anchor is Rect {
  if (!anchor) return false;
  if (anchor.right - anchor.left <= 0 || anchor.bottom - anchor.top <= 0) {
    return false;
  }

  return (
    anchor.right >= 0 &&
    anchor.bottom >= 0 &&
    anchor.left <= viewport.width &&
    anchor.top <= viewport.height
  );
}

// Below the anchor with the right edges aligned; above when it does not fit; always inside the viewport margin.
// Returns undefined when there is no usable anchor, so nothing is drawn at a wrong place.
function placeTooltip(
  params: PlaceTooltipParams,
): TooltipPlacement | undefined {
  const { anchor, bubble, gap, margin, viewport } = params;

  if (!isUsable(anchor, viewport)) return undefined;

  const fitsBelow =
    anchor.bottom + gap + bubble.height <= viewport.height - margin;
  const side = fitsBelow ? "below" : "above";
  const top = fitsBelow
    ? anchor.bottom + gap
    : anchor.top - gap - bubble.height;

  const maxLeft = Math.max(margin, viewport.width - margin - bubble.width);
  const left = clamp(anchor.right - bubble.width, margin, maxLeft);

  const center = (anchor.left + anchor.right) / 2;
  const arrowX = clamp(
    center - left,
    ARROW_INSET,
    Math.max(ARROW_INSET, bubble.width - ARROW_INSET),
  );

  return { arrowX, left, side, top };
}

export { ARROW_INSET };
export default placeTooltip;
