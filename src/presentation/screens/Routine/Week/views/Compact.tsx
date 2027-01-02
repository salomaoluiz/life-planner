import { useEffect, useRef } from "react";
import { ScrollView, View } from "react-native";

import {
  AdaptiveViewProps,
  DayPillStrip,
  IconButton,
  Screen,
  Text,
} from "@components";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import OwnerChips from "@screens/Routine/components/OwnerChips";
import RoutineFilter from "@screens/Routine/components/RoutineFilter";
import TodayToast from "@screens/Routine/components/TodayToast";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import routineTestIds from "@screens/Routine/testIds";

import WeekBanner from "../components/WeekBanner";
import WeekDaySection from "../components/WeekDaySection";
import WeekGate from "../components/WeekGate";
import WeekGoalsCard from "../components/WeekGoalsCard";
import WeekNav from "../components/WeekNav";
import WeekSheet from "../components/WeekSheet";
import { RoutineWeekVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.week;
const FILTER_RADIUS = 12;

// "Celular · Semana": the title with the filter button, the week arrows, the 7 day pills, the owner chips, the goals
// card and the days stacked Monday to Sunday; a tap on an item opens the bottom sheet with the same actions as the web.
function Compact({ vm }: AdaptiveViewProps<RoutineWeekVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const scroll = useRef<ScrollView>(null);
  const offsets = useRef<Record<string, number>>({});
  const bodyTop = useRef(0);
  const pending = useRef(true);

  // Opens at today (this week) or Monday, and a tap on a pill scrolls to that day. The offsets come from the layout of
  // the sections, which is measured after the first render: the jump waits for them.
  function scrollToSelected() {
    const y = vm.selectedDay ? offsets.current[vm.selectedDay] : undefined;

    if (pending.current && y !== undefined) {
      pending.current = false;
      scroll.current?.scrollTo({ animated: false, y: bodyTop.current + y });
    }
  }

  useEffect(() => {
    pending.current = true;
    scrollToSelected();
  }, [vm.selectedDay, vm.scrollNonce, vm.week]);

  return (
    <Screen
      overlay={
        <TodayToast
          compact
          onHide={vm.mutations.dismissToast}
          toast={vm.mutations.toast}
        />
      }
      scroll
      scrollRef={scroll}
      testID={ids.screen}
    >
      <View style={styles.screen}>
        <SectionHeader
          actions={
            <IconButton
              accessibilityLabel={vm.filter.label}
              cornerRadius={FILTER_RADIUS}
              name="filter-variant"
              onPress={vm.filter.onOpen}
              testID={ids.filter}
              variant="outlined"
            />
          }
          section="week"
        />
        <WeekNav
          canNext={vm.canNext}
          canPrev={vm.canPrev}
          compact
          isCurrent={vm.isCurrent}
          label={vm.label}
          onCurrent={vm.onCurrent}
          onNext={vm.onNext}
          onPrev={vm.onPrev}
        />
        <DayPillStrip
          days={vm.pills}
          label={t("routines.week.a11y.pills")}
          onSelect={vm.onSelectDay}
          testID={ids.pills}
        />
        <OwnerChips
          chips={vm.chips}
          onChange={vm.onOwnerChange}
          small
          testID={ids.owners}
          value={vm.ownerFilter}
        />
        <RoutineFilter filter={vm.filter} hideTrigger testID={ids.filter} />
        {vm.banner ? <WeekBanner message={vm.banner} /> : null}
        <WeekGate vm={vm}>
          <View
            onLayout={(event) => {
              bodyTop.current = event.nativeEvent.layout.y;
              scrollToSelected();
            }}
            style={styles.screen}
            testID={ids.days}
          >
            <WeekGoalsCard rows={vm.rows} />
            {vm.showScrollHint ? (
              <Text.Caption
                align="center"
                size={12}
                testID={ids.scrollHint}
                tone="secondary"
                value={t("routines.week.scrollHint", {
                  days: new Intl.ListFormat(languageTag, {
                    type: "conjunction",
                  }).format(vm.hintDays),
                })}
                weight="700"
              />
            ) : null}
            {vm.daySections.map((day) => (
              <WeekDaySection
                day={day}
                key={day.date}
                onComments={vm.onCommentsChip}
                onLayout={(date, y) => {
                  offsets.current[date] = y;
                  scrollToSelected();
                }}
                onSelect={vm.onSelectChip}
                selectedKey={vm.selectedKey}
              />
            ))}
          </View>
        </WeekGate>
      </View>
      <WeekSheet
        detail={vm.detail}
        onAction={(name) => {
          const item = vm.selectedItem;

          if (item) {
            vm.onAction(name, item);
          }
        }}
        onClose={vm.onCloseDetail}
      />
    </Screen>
  );
}

export default Compact;
