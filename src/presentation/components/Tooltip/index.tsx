import { ReactNode, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { isWeb } from "@utils/platform";

import TooltipBubble, { TooltipAnchor } from "./TooltipBubble";

export interface TooltipProps {
  children: ReactNode;
  /** What the bubble shows; no content = no tooltip */
  content?: ReactNode;
  testID?: string;
}

// Web only: the bubble shows under the children while the pointer is over them or a child has the keyboard focus. Native renders the children as they are.
function Tooltip(props: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const [anchor, setAnchor] = useState<TooltipAnchor>();
  const ref = useRef<View>(null);

  // A scroll of any ancestor or a resize moves the anchor: hide like a hover out.
  useEffect(() => {
    if (!visible || typeof window.addEventListener !== "function") return;

    function hide() {
      setVisible(false);
    }

    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);

    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [visible]);

  function show(event?: { currentTarget?: unknown }) {
    // On the web the host node is a DOM element: where it is on the page places the bubble.
    // The element that received the event is measured; the ref is the fallback.
    const target = (event?.currentTarget ?? ref.current) as unknown as null | {
      getBoundingClientRect?: () => TooltipAnchor;
    };
    const rect = target?.getBoundingClientRect?.();

    setAnchor(
      rect && {
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
        top: rect.top,
      },
    );
    setVisible(true);
  }

  if (!isWeb() || !props.content) {
    return <>{props.children}</>;
  }

  return (
    <Pressable
      accessible={false}
      focusable={false}
      onBlur={() => setVisible(false)}
      onFocus={show}
      onHoverIn={show}
      onHoverOut={() => setVisible(false)}
      ref={ref}
      style={styles.anchor}
    >
      {props.children}
      {visible && (
        <TooltipBubble anchor={anchor} testID={props.testID}>
          {props.content}
        </TooltipBubble>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({ anchor: { zIndex: 10 } });

export default Tooltip;
