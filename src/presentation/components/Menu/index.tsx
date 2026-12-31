import * as React from "react";
import { Menu as PaperMenu } from "react-native-paper";

import { useKitTheme } from "@components/utils/useKitTheme";

export interface MenuProps {
  anchor: React.ReactNode;
  children: React.ReactNode;
  onDismiss: () => void;
  /** Spec 182: `popover` is the task menu of the routine detail (300 px wide, radius 14, padding 6, surface fill; the
   * entries are `ActionMenuItem`s). The default keeps the Paper look. */
  variant?: "default" | "popover";
  visible: boolean;
}

const POPOVER = { padding: 6, radius: 14, width: 300 };

function Menu({ anchor, children, onDismiss, variant, visible }: MenuProps) {
  const { colors } = useKitTheme();

  return (
    <PaperMenu
      anchor={anchor}
      contentStyle={
        variant === "popover"
          ? {
              backgroundColor: colors.surface,
              borderRadius: POPOVER.radius,
              padding: POPOVER.padding,
              width: POPOVER.width,
            }
          : undefined
      }
      onDismiss={onDismiss}
      visible={visible}
    >
      {children}
    </PaperMenu>
  );
}

export default Menu;
