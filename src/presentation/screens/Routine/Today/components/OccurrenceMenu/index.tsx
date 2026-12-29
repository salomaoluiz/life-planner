import { ReactNode } from "react";

import { useTranslation } from "@presentation/i18n";
import RoutineMenu from "@screens/Routine/components/RoutineMenu";
import routineTestIds from "@screens/Routine/testIds";
import { OccurrenceUI } from "@screens/Routine/Today/models/OccurrenceUIModel";

export interface OccurrenceMenuProps {
  anchor: ReactNode;
  model: OccurrenceUI;
  onClose: () => void;
  onMarkBy: () => void;
  onOpenTask: () => void;
  onSkip: () => void;
  onUndo: () => void;
  visible: boolean;
}

const ids = routineTestIds.today;

// Spec 174 FR 27: "Skip…", "Mark by…" (family routines), "Open task", and "Undo" on a marked row. A read-only family
// has no write entry. A popover on the wide layout, a bottom sheet on the phone (the shared routine menu).
function OccurrenceMenu(props: OccurrenceMenuProps) {
  const { t } = useTranslation();
  const { marked, readOnly } = props.model;
  const items = [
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
