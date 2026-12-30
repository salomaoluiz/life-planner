import { ReactNode } from "react";

import {
  SwapMenuItem,
  swapMenuItems,
} from "@domain/services/routine/routineSwapRules";
import { useTranslation } from "@presentation/i18n";
import RoutineMenu from "@screens/Routine/components/RoutineMenu";
import routineTestIds from "@screens/Routine/testIds";
import { OccurrenceUI } from "@screens/Routine/Today/models/OccurrenceUIModel";

export interface OccurrenceMenuProps {
  anchor: ReactNode;
  meId: string;
  model: OccurrenceUI;
  onCancelRequest: () => void;
  onChange: () => void;
  onClose: () => void;
  onMarkBy: () => void;
  onOpenTask: () => void;
  onPass: () => void;
  onSkip: () => void;
  onSwap: () => void;
  onUndo: () => void;
  today: string;
  visible: boolean;
}

const ids = routineTestIds.today;

interface MenuEntry {
  key: string;
  label: string;
  onPress: () => void;
  testID: string;
}

// Spec 174 FR 27: "Skip…", "Mark by…" (family routines), "Open task", and "Undo" on a marked row. A read-only family
// has no write entry. A popover on the wide layout, a bottom sheet on the phone (the shared routine menu).
function OccurrenceMenu(props: OccurrenceMenuProps) {
  const { t } = useTranslation();
  const { marked, readOnly } = props.model;
  const requestItems = swapMenuItems({
    isFamily: props.model.isFamily,
    meId: props.meId,
    occurrence: props.model.occurrence,
    readOnly,
    today: props.today,
  });
  const requestEntries: Record<SwapMenuItem, MenuEntry> = {
    cancel: {
      key: "cancel",
      label: t("routines.swap.menu.cancel"),
      onPress: props.onCancelRequest,
      testID: ids.menuCancel(props.model.taskId, props.model.dueDate),
    },
    change: {
      key: "change",
      label: t("routines.swap.menu.change"),
      onPress: props.onChange,
      testID: ids.menuChange(props.model.taskId, props.model.dueDate),
    },
    pass: {
      key: "pass",
      label: t("routines.swap.menu.pass"),
      onPress: props.onPass,
      testID: ids.menuPass(props.model.taskId, props.model.dueDate),
    },
    swap: {
      key: "swap",
      label: t("routines.swap.menu.swap"),
      onPress: props.onSwap,
      testID: ids.menuSwap(props.model.taskId, props.model.dueDate),
    },
  };
  // Spec 177 FR 20: the request items come first, in order, then the existing ones.
  const items: MenuEntry[] = [
    ...requestItems.map((item) => requestEntries[item]),
    ...(!readOnly && !marked
      ? [
          {
            key: "skip",
            label: t("routines.menu.skip"),
            onPress: props.onSkip,
            testID: ids.menuSkip,
          },
        ]
      : []),
    ...(!readOnly && !marked && props.model.isFamily
      ? [
          {
            key: "markBy",
            label: t("routines.menu.markBy"),
            onPress: props.onMarkBy,
            testID: ids.menuMarkBy,
          },
        ]
      : []),
    {
      key: "open",
      label: t("routines.menu.openTask"),
      onPress: props.onOpenTask,
      testID: ids.menuOpenTask,
    },
    ...(!readOnly && marked
      ? [
          {
            key: "undo",
            label: t("routines.menu.undo"),
            onPress: props.onUndo,
            testID: ids.menuUndo,
          },
        ]
      : []),
  ];

  return (
    <RoutineMenu
      anchor={props.anchor}
      closeLabel={t("common.actions.close")}
      items={items}
      onClose={props.onClose}
      title={props.model.name}
      visible={props.visible}
    />
  );
}

export default OccurrenceMenu;
