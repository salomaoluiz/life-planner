import { View } from "react-native";

import {
  AdaptiveViewProps,
  Divider,
  Screen,
  Text,
  WeekGoalChip,
  WeekGrid,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import OwnerChips from "@screens/Routine/components/OwnerChips";
import RoutineFilter from "@screens/Routine/components/RoutineFilter";
import TodayToast from "@screens/Routine/components/TodayToast";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import { formatShortDay } from "@screens/Routine/models/OccurrenceUIModel";
import routineTestIds from "@screens/Routine/testIds";

import WeekBanner from "../components/WeekBanner";
import WeekCell from "../components/WeekCell";
import WeekDetailBar from "../components/WeekDetailBar";
import WeekGate from "../components/WeekGate";
import WeekLegend from "../components/WeekLegend";
import WeekNav from "../components/WeekNav";
import WeekRowHead from "../components/WeekRowHead";
import { RoutineWeekVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.week;
const SCREEN_MAX_WIDTH = 1360;

// "Web · Semana": the title with the week arrows and "Today", the owner chips, the routine filter and the legend, the
// grid (people x days, the "This week" goals above their row) and the detail bar of the chosen occurrence.
function Wide({ vm }: AdaptiveViewProps<RoutineWeekVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const grid = vm.grid;

  return (
    <Screen
      maxWidth={SCREEN_MAX_WIDTH}
      overlay={
        <TodayToast
          onHide={vm.mutations.dismissToast}
          toast={vm.mutations.toast}
        />
      }
      scroll
      testID={ids.screen}
    >
      <View style={styles.screen}>
        <SectionHeader
          actions={
            <WeekNav
              canNext={vm.canNext}
              canPrev={vm.canPrev}
              compact={false}
              isCurrent={vm.isCurrent}
              label={vm.label}
              onCurrent={vm.onCurrent}
              onNext={vm.onNext}
              onPrev={vm.onPrev}
            />
          }
          section="week"
        />
        {vm.banner ? <WeekBanner message={vm.banner} /> : null}
        <View style={styles.toolbar}>
          <OwnerChips
            chips={vm.chips}
            onChange={vm.onOwnerChange}
            testID={ids.owners}
            value={vm.ownerFilter}
          />
          {vm.chips.length > 0 ? (
            <View style={styles.divider}>
              <Divider vertical />
            </View>
          ) : null}
          <RoutineFilter filter={vm.filter} testID={ids.filter} />
          <View style={styles.spacer} />
          <WeekLegend />
        </View>
        <WeekGate vm={vm}>
          {grid ? (
            <>
              <WeekGrid
                columns={grid.days.map((day) => ({
                  highlight: day.isToday,
                  id: day.date,
                  label: day.isToday
                    ? t("routines.week.dayToday", {
                        day: formatShortDay(day.date, t),
                      })
                    : formatShortDay(day.date, t),
                  sub: t("routines.week.doneCount", {
                    done: day.done,
                    total: day.total,
                  }),
                  testID: ids.day(day.date),
                }))}
                header={{
                  first: t("routines.week.person"),
                  last: t("routines.week.weekTotal"),
                }}
                rows={vm.rows.map((row) => ({
                  band:
                    row.goals.length > 0 ? (
                      <View style={styles.band}>
                        <Text.Caption
                          size={11}
                          tone="secondary"
                          value={t("routines.week.thisWeekBand").toUpperCase()}
                          weight="800"
                        />
                        {row.goals.map((goal) => (
                          <WeekGoalChip
                            count={goal.count}
                            key={goal.key}
                            label={goal.missedLabel ?? goal.label}
                            progress={goal.progress}
                            testID={ids.goal(goal.taskId)}
                            tone={goal.missedLabel ? "missed" : "default"}
                          />
                        ))}
                      </View>
                    ) : undefined,
                  cells: grid.days.map((day) => ({
                    content: (
                      <WeekCell
                        chips={row.cells[day.date] ?? []}
                        date={day.date}
                        expanded={vm.expanded.includes(`${row.id}|${day.date}`)}
                        onComments={vm.onCommentsChip}
                        onSelect={vm.onSelectChip}
                        onToggle={vm.onToggleCell}
                        rowId={row.id}
                        selectedKey={vm.selectedKey}
                      />
                    ),
                    testID: ids.cell(row.id, day.date),
                  })),
                  end: (
                    <View>
                      <Text.BodyStrong
                        align="right"
                        size={15}
                        tabular
                        value={row.end}
                        weight="800"
                      />
                      <Text.Caption
                        align="right"
                        size={11}
                        tone="secondary"
                        value={t("routines.week.doneShort")}
                        weight="700"
                      />
                    </View>
                  ),
                  first: <WeekRowHead row={row} />,
                  id: row.id,
                  testID: ids.row(row.id),
                }))}
                testID={ids.grid}
              />
              <WeekDetailBar
                detail={vm.detail}
                onAction={(name) => {
                  const item = vm.selectedItem;

                  if (item) {
                    vm.onAction(name, item);
                  }
                }}
              />
            </>
          ) : null}
        </WeekGate>
      </View>
    </Screen>
  );
}

export default Wide;
