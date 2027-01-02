import { View } from "react-native";

import {
  AdaptiveViewProps,
  NoteBox,
  Screen,
  SurfaceBlock,
  Text,
  TintCard,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import TodayToast from "@screens/Routine/components/TodayToast";
import routineTestIds from "@screens/Routine/testIds";

import DoersCard from "../components/DoersCard";
import GoalBarChart from "../components/GoalBarChart";
import HistoryCalendar from "../components/HistoryCalendar";
import HistoryDayDetail from "../components/HistoryDayDetail";
import HistoryGate from "../components/HistoryGate";
import HistoryHeader from "../components/HistoryHeader";
import NumberTiles from "../components/NumberTiles";
import PeriodChips from "../components/PeriodChips";
import { RoutineTaskHistoryVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.history;

// "Web · Histórico da tarefa": the header, the numbers card (title, period chips, four tiles), then the calendar on the
// left and the day detail, "Who did it" and "How we count" on the right. A ONCE task shows its status line instead of the
// numbers.
function Wide({ vm }: AdaptiveViewProps<RoutineTaskHistoryVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const model = vm.model;

  function renderNumbers() {
    if (!model) {
      return null;
    }

    if (!model.hasStats) {
      return (
        <SurfaceBlock gap={8}>
          <Text.Heading
            size={16}
            testID={ids.onceStatus}
            value={model.onceStatus ?? ""}
            weight="800"
          />
        </SurfaceBlock>
      );
    }

    return (
      <SurfaceBlock gap={16} testID="routines.history.numbers">
        <View style={styles.titleRow}>
          <View style={styles.grow}>
            <Text.Heading
              accessibilityRole="header"
              size={16}
              value={t("routines.history.numbers.title")}
              weight="800"
            />
          </View>
          <Text.Caption
            size={13}
            tone="secondary"
            value={t("routines.history.period.label")}
            weight="700"
          />
          <PeriodChips vm={vm} />
        </View>
        {model.emptyNote ? (
          <NoteBox testID={ids.empty} text={t("routines.history.empty")} />
        ) : null}
        <NumberTiles vm={vm} />
      </SurfaceBlock>
    );
  }

  return (
    <Screen
      overlay={
        <TodayToast
          onHide={vm.dismissToast}
          testIDs={{ toast: ids.toast, undo: ids.toastUndo }}
          toast={vm.toast}
        />
      }
      scroll
      testID={ids.screen}
    >
      <View style={styles.screen}>
        <HistoryGate vm={vm}>
          <HistoryHeader vm={vm} />
          {model?.scheduleNotice ? (
            <TintCard
              icon="information-outline"
              lines={[model.scheduleNotice.body]}
              testID={ids.scheduleNotice}
              title={model.scheduleNotice.title}
            />
          ) : null}
          {renderNumbers()}
          <View style={styles.body}>
            <View style={styles.calendarColumn}>
              <HistoryCalendar selected={vm.selectedDefault} vm={vm} />
              {model?.goalChart ? <GoalBarChart {...model.goalChart} /> : null}
            </View>
            <View style={styles.side}>
              <HistoryDayDetail
                date={vm.selectedDefault}
                detail={vm.detailDefault}
                variant="card"
                vm={vm}
              />
              {vm.actionError ? (
                <Text.Caption tone="expense" value={vm.actionError} />
              ) : null}
              <DoersCard vm={vm} />
              {model?.hasStats ? (
                <TintCard
                  lines={model.ruleLines}
                  testID={ids.rule}
                  title={t("routines.history.rule.title")}
                />
              ) : null}
            </View>
          </View>
        </HistoryGate>
      </View>
    </Screen>
  );
}

export default Wide;
