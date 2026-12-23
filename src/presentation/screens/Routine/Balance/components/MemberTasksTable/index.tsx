import { View } from "react-native";

import { Card, Divider, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { PersonUI } from "@screens/Routine/Balance/models/BalanceUIModel";
import useStyles, { WEB } from "@screens/Routine/Balance/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface MemberTasksTableProps {
  person?: PersonUI;
}

const COLUMNS = { how: 120, points: 60, times: 60, weight: 110 } as const;

// "Tasks of <name> this week": task and routine, how (assignee or rotation turn), weight, times and points.
function MemberTasksTable({ person }: MemberTasksTableProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  if (!person) {
    return null;
  }

  function cell(width: number) {
    return { width };
  }

  return (
    <Card
      cornerRadius={WEB.cardRadius}
      padding="lg"
      testID={routineTestIds.balance.memberTasks(person.id)}
    >
      <View style={styles.section}>
        <Text.BodyStrong
          value={t("routines.balance.tasksOf", { name: person.name })}
        />
        <View role="table">
          <View role="row" style={styles.tableHeader}>
            <View style={styles.fill}>
              <Text.Caption
                tone="secondary"
                value={t("routines.balance.table.task")}
              />
            </View>
            <View style={cell(COLUMNS.how)}>
              <Text.Caption
                tone="secondary"
                value={t("routines.balance.table.how")}
              />
            </View>
            <View style={cell(COLUMNS.weight)}>
              <Text.Caption
                align="right"
                tone="secondary"
                value={t("routines.balance.table.weight")}
              />
            </View>
            <View style={cell(COLUMNS.times)}>
              <Text.Caption
                align="right"
                tone="secondary"
                value={t("routines.balance.table.times")}
              />
            </View>
            <View style={cell(COLUMNS.points)}>
              <Text.Caption
                align="right"
                tone="secondary"
                value={t("routines.balance.table.points")}
              />
            </View>
          </View>
          <Divider />
          {person.tasks.length === 0 ? (
            <Text.Caption tone="secondary" value={t("routines.card.noTasks")} />
          ) : null}
          {person.tasks.map((task) => (
            <View key={task.id}>
              <View role="row" style={styles.tableRow}>
                <View style={styles.fill}>
                  <Text.Body numberOfLines={2}>
                    <Text.BodyStrong value={task.name} />
                    <Text.Caption
                      tone="secondary"
                      value={` · ${task.routineName}`}
                    />
                  </Text.Body>
                </View>
                <View style={cell(COLUMNS.how)}>
                  <Text.Caption tone="secondary" value={task.how} />
                </View>
                <View style={cell(COLUMNS.weight)}>
                  <Text.Caption align="right" value={task.weightLabel} />
                </View>
                <View style={cell(COLUMNS.times)}>
                  <Text.Caption align="right" value={task.times} />
                </View>
                <View style={cell(COLUMNS.points)}>
                  <Text.BodyStrong align="right" value={String(task.points)} />
                </View>
              </View>
              <Divider />
            </View>
          ))}
        </View>
      </View>
    </Card>
  );
}

export default MemberTasksTable;
