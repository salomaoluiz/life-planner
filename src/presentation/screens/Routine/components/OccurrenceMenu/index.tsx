import { ReactNode } from "react";

import {
  SwapMenuItem,
  swapMenuItems,
} from "@domain/services/routine/routineSwapRules";
import { useTranslation } from "@presentation/i18n";
import RoutineMenu from "@screens/Routine/components/RoutineMenu";
import { OccurrenceUI } from "@screens/Routine/models/OccurrenceUIModel";
import routineTestIds from "@screens/Routine/testIds";

export interface OccurrenceMenuProps {
  anchor: ReactNode;
  // Spec 179: the Overdue screen has "Skip" as a button of the row, so the menu leaves it out.
  hideSkip?: boolean;
  meId: string;
  model: OccurrenceUI;
  onCancelRequest: () => void;
  onChange: () => void;
  onClose: () => void;
  // Spec 190 FR 16: the "Comments" item, always present once the screen wires it.
  onComments?: () => void;
  // Spec 191 FR 7: "Day's entries" of a goal task (the entries modal); a goal task has no "Mark done" and no "Undo" of its own
  // `DONE` (the entries move it).
  onGoalEntries?: () => void;
  onMarkBy: () => void;
  // Spec 179: a first "Mark done" entry (the phone missed rows have no button for it).
  onMarkDone?: { label: string; onPress: () => void; testID: string };
  // Spec 185 FR 22: "Mark done with a note" (the Mark done dialog), after "Mark done" and before "Skip".
  onMarkDoneWithNote?: () => void;
  onOpenTask: () => void;
  onPass: () => void;
  onSkip: () => void;
  onSwap: () => void;
  onUndo: () => void;
  // Spec 182 FR 2: "View task history" after "Open task" (a read: it stays for a read-only family).
  onViewHistory?: () => void;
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
  const goal = props.model.goal !== undefined;
  const autoDone = goal && props.model.occurrence.mark?.status === "DONE";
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
    ...(props.onGoalEntries && goal && !readOnly
      ? [
          {
            key: "goalEntries",
            label: t("routines.goal.dayEntries"),
            onPress: props.onGoalEntries,
            testID: ids.menuGoalEntries,
          },
        ]
      : []),
    ...(props.onMarkDone && !readOnly && !marked && !goal
      ? [{ key: "markDone", ...props.onMarkDone }]
      : []),
    ...(props.onMarkDoneWithNote && !readOnly && !marked && !goal
      ? [
          {
            key: "markNote",
            label: t("routines.markDone.confirmNote"),
            onPress: props.onMarkDoneWithNote,
            testID: routineTestIds.occurrenceMenu.markNote,
          },
        ]
      : []),
    ...requestItems.map((item) => requestEntries[item]),
    ...(!readOnly && !marked && !props.hideSkip
      ? [
          {
            key: "skip",
            label: t("routines.menu.skip"),
            onPress: props.onSkip,
            testID: ids.menuSkip,
          },
        ]
      : []),
    ...(!readOnly && !marked && props.model.isFamily && !goal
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
    ...(props.onComments
      ? [
          {
            key: "comments",
            label: t("routines.comments.menu"),
            onPress: props.onComments,
            testID: ids.menuComments,
          },
        ]
      : []),
    ...(props.onViewHistory
      ? [
          {
            key: "history",
            label: t("routines.occurrenceMenu.history"),
            onPress: props.onViewHistory,
            testID: routineTestIds.occurrenceMenu.history,
          },
        ]
      : []),
    ...(!readOnly && marked && !autoDone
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
