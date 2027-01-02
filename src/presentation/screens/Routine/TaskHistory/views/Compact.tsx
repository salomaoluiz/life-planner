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

// "Celular · Histórico da tarefa": the header, the schedule notice, the chips, the numbers as a 2x2 grid, the calendar with
// 46 px cells and its legend, "Who did it" and "How we count"; a day opens in a bottom sheet.
function Compact({ vm }: AdaptiveViewProps<RoutineTaskHistoryVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const model = vm.model;

  return (
    <Screen
      overlay={
        <TodayToast
          compact
          onHide={vm.dismissToast}
          testIDs={{ toast: ids.toast, undo: ids.toastUndo }}
          toast={vm.toast}
        />
      }
      scroll
      testID={ids.screen}
    >
      <View style={styles.screenCompact}>
        <HistoryGate vm={vm}>
          <HistoryHeader compact vm={vm} />
          {model ? (
            <Text.Caption
              size={13}
              tone="secondary"
              value={model.summaryLine}
              weight="600"
            />
          ) : null}
          {model?.archivedTag ? (
            <Text.Caption
              size={12}
              testID={ids.archived}
              tone="warning"
              value={model.archivedTag}
              weight="700"
            />
          ) : null}
          {model?.scheduleNotice ? (
            <TintCard
              icon="information-outline"
              lines={[model.scheduleNotice.body]}
              testID={ids.scheduleNotice}
              title={model.scheduleNotice.title}
            />
          ) : null}
          {model?.hasStats ? (
            <>
              <PeriodChips compact vm={vm} />
              {model.emptyNote ? (
                <NoteBox
                  testID={ids.empty}
                  text={t("routines.history.empty")}
                />
              ) : null}
              <NumberTiles compact vm={vm} />
            </>
          ) : (
            <SurfaceBlock gap={8} variant="phone">
              <Text.Heading
                size={15}
                testID={ids.onceStatus}
                value={model?.onceStatus ?? ""}
                weight="800"
              />
            </SurfaceBlock>
          )}
          <HistoryCalendar compact selected={vm.selected} vm={vm} />
          {model?.goalChart ? (
            <GoalBarChart compact {...model.goalChart} />
          ) : null}
          <DoersCard compact vm={vm} />
          {model?.hasStats ? (
            <TintCard
              compact
              lines={model.ruleLines}
              testID={ids.rule}
              title={t("routines.history.rule.title")}
            />
          ) : null}
          {vm.actionError ? (
            <Text.Caption tone="expense" value={vm.actionError} />
          ) : null}
        </HistoryGate>
      </View>
      <HistoryDayDetail
        date={vm.selected}
        detail={vm.detail}
        variant="sheet"
        vm={vm}
      />
    </Screen>
  );
}

export default Compact;
