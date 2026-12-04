import { ReactNode } from "react";

import { BottomSheet, ListItem, Menu } from "@components";
import useIsWideLayout from "@presentation/hooks/useIsWideLayout";

export interface ActionMenuItem {
  destructive?: boolean;
  key: string;
  label: string;
  onPress: () => void;
  selected?: boolean;
  testID: string;
}

export interface ActionMenuProps {
  anchor: ReactNode;
  closeLabel: string;
  items: ActionMenuItem[];
  onClose: () => void;
  title: string;
  visible: boolean;
}

// A menu next to its anchor on the wide layout, a bottom sheet on the phone (like the sort menu of the asset list).
function ActionMenu(props: ActionMenuProps) {
  const wide = useIsWideLayout();
  const list = props.items.map((item, index) => (
    <ListItem
      divider={index < props.items.length - 1}
      inset
      key={item.key}
      onPress={() => {
        props.onClose();
        item.onPress();
      }}
      selected={item.selected}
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

export default ActionMenu;
