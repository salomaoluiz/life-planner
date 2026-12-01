import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useKitTheme } from "@components/utils/useKitTheme";

import placeTooltip, { Size, TooltipPlacement } from "./placement";
import { TooltipBubbleProps } from "./TooltipBubble";

const MIN_WIDTH = 120;
const MAX_WIDTH = 300;
const ARROW_SIZE = 10;
const MARGIN = 8;

// Web: the bubble is drawn in the document body, outside the scrolling list, so no row below can paint over it
// (a list cell is positioned absolutely and clips or covers what overflows it).
// It paints hidden first, is measured, then placed next to the anchor; without a usable anchor nothing is drawn.
function TooltipBubble(props: TooltipBubbleProps) {
  const { colors, radius, spacing } = useKitTheme();
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>();
  const gap = spacing.xxs + ARROW_SIZE / 2;

  useLayoutEffect(() => {
    const box = ref.current?.getBoundingClientRect();

    if (box) setSize({ height: box.height, width: box.width });
  }, [props.anchor]);

  if (!props.anchor) return null;

  const placement: TooltipPlacement | undefined =
    size &&
    placeTooltip({
      anchor: props.anchor,
      bubble: size,
      gap,
      margin: MARGIN,
      viewport: { height: window.innerHeight, width: window.innerWidth },
    });

  if (size && !placement) return null;

  const below = placement?.side !== "above";
  const arrow = `1px solid ${colors.border}`;

  return createPortal(
    <div
      data-testid={props.testID}
      ref={ref}
      style={{
        background: colors.surfaceRaised,
        border: `1px solid ${colors.border}`,
        borderRadius: radius.md,
        boxShadow: `0 12px 32px ${colors.scrim}`,
        boxSizing: "border-box",
        left: placement?.left ?? 0,
        maxWidth: MAX_WIDTH,
        minWidth: MIN_WIDTH,
        padding: spacing.sm,
        pointerEvents: "none",
        position: "fixed",
        top: placement?.top ?? 0,
        visibility: placement ? "visible" : "hidden",
        width: "max-content",
        zIndex: 1000,
      }}
    >
      {props.children}
      {placement && (
        <div
          style={{
            background: colors.surfaceRaised,
            borderBottom: below ? undefined : arrow,
            borderLeft: below ? arrow : undefined,
            borderRight: below ? undefined : arrow,
            borderTop: below ? arrow : undefined,
            height: ARROW_SIZE,
            left: placement.arrowX - ARROW_SIZE / 2,
            position: "absolute",
            transform: "rotate(45deg)",
            width: ARROW_SIZE,
            ...(below
              ? { top: -ARROW_SIZE / 2 - 1 }
              : { bottom: -ARROW_SIZE / 2 - 1 }),
          }}
        />
      )}
    </div>,
    document.body,
  );
}

export default TooltipBubble;
