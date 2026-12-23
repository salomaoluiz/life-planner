import { ReactNode } from "react";

import { BottomSheet, ListItem, Menu } from "@components";
import useIsWideLayout from "@presentation/hooks/useIsWideLayout";

export interface RoutineMenuItem {
  destructive?: boolean;
  disabled?: boolean;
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
  visible: boolean;
}

// Spec 173 FR 23: the overflow menu of a routine: a menu next to its anchor on the wide layout, a bottom sheet on the
// phone.
function RoutineMenu(props: RoutineMenuProps) {
  const wide = useIsWideLayout();
  const list = props.items.map((item, index) => (
    <ListItem
      destructive={item.destructive}
      disabled={item.disabled}
      divider={index < props.items.length - 1}
      inset
      key={item.key}
      onPress={
        item.disabled
          ? undefined
          : () => {
              props.onClose();
              item.onPress();
            }
      }
      testID={item.testID}
      title={item.label}
    />
  ));

  if (wide) {
    return (
      <Menu
        anchor={props.anchor}
        onDismiss={props.onClose}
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
