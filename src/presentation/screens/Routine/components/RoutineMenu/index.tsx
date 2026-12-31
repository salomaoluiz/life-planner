import { ReactNode } from "react";

import { ActionMenuItem, BottomSheet, ListItem, Menu } from "@components";
import useIsWideLayout from "@presentation/hooks/useIsWideLayout";

export interface RoutineMenuItem {
  destructive?: boolean;
  disabled?: boolean;
  // Spec 182: the entry the menu is about (View history), accent-soft with an icon; only on the `task` variant.
  emphasis?: boolean;
  icon?: string;
  key: string;
  label: string;
  onPress: () => void;
  testID: string;
}

export interface RoutineMenuProps {
  anchor: ReactNode;
  closeLabel: string;
  items: RoutineMenuItem[];
  onClose: () => void;
  title: string;
  // Spec 182: `task` is the popover of a task row (300 px, 44 px entries, no dividers); the default keeps the list look.
  variant?: "default" | "task";
  visible: boolean;
}

// Spec 173 FR 23: the overflow menu of a routine: a menu next to its anchor on the wide layout, a bottom sheet on the
// phone.
function RoutineMenu(props: RoutineMenuProps) {
  const wide = useIsWideLayout();
  const task = props.variant === "task";

  function press(item: RoutineMenuItem) {
    return item.disabled
      ? undefined
      : () => {
          props.onClose();
          item.onPress();
        };
  }

  const list = props.items.map((item, index) =>
    task ? (
      <ActionMenuItem
        destructive={item.destructive}
        disabled={item.disabled}
        emphasis={item.emphasis}
        icon={item.icon}
        key={item.key}
        label={item.label}
        onPress={press(item)}
        testID={item.testID}
      />
    ) : (
      <ListItem
        destructive={item.destructive}
        disabled={item.disabled}
        divider={index < props.items.length - 1}
        inset
        key={item.key}
        onPress={press(item)}
        testID={item.testID}
        title={item.label}
      />
    ),
  );

  if (wide) {
    return (
      <Menu
        anchor={props.anchor}
        onDismiss={props.onClose}
        variant={task ? "popover" : "default"}
        visible={props.visible}
      >
        {list}
      </Menu>
    );
  }

  return (
    <>
      {props.anchor}
      <BottomSheet
        closeLabel={props.closeLabel}
        onClose={props.onClose}
        title={props.title}
        visible={props.visible}
      >
        {list}
      </BottomSheet>
    </>
  );
}

export default RoutineMenu;
