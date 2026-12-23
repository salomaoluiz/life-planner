import { View } from "react-native";

import { BottomSheet, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { PersonUI } from "@screens/Routine/Balance/models/BalanceUIModel";
import useStyles from "@screens/Routine/Balance/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface MemberTasksSheetProps {
  onClose: () => void;
  person?: PersonUI;
}

// "Celular": a tap on a person opens the table of their tasks as stacked rows in a bottom sheet.
function MemberTasksSheet({ onClose, person }: MemberTasksSheetProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  if (!person) {
    return null;
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      onClose={onClose}
      presentation="modal"
      testID={routineTestIds.balance.memberTasks(person.id)}
      title={t("routines.balance.tasksOf", { name: person.name })}
      visible
    >
      <View style={styles.section}>
        {person.tasks.length === 0 ? (
          <Text.Caption tone="secondary" value={t("routines.card.noTasks")} />
        ) : null}
        {person.tasks.map((task) => (
          <View key={task.id} style={styles.tableCell}>
            <View style={styles.nameRow}>
              <View style={styles.fill}>
                <Text.BodyStrong value={task.name} />
              </View>
              <Text.BodyStrong value={String(task.points)} />
            </View>
            <Text.Caption
              tone="secondary"
              value={[
                task.routineName,
                task.how,
                task.weightLabel,
                task.times,
              ].join(" · ")}
            />
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}

export default MemberTasksSheet;
