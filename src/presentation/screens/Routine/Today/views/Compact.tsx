import { View } from "react-native";

import { AdaptiveViewProps, Callout, Screen, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import TodayToast from "@screens/Routine/components/TodayToast";
import SectionHeader from "@screens/Routine/Layout/components/SectionHeader";
import routineTestIds from "@screens/Routine/testIds";

import DayNav from "../components/DayNav";
import NextDaysCard from "../components/NextDaysCard";
import ProgressCard from "../components/ProgressCard";
import TodayBody from "../components/TodayBody";
import TodaySection from "../components/TodaySection";
import TodayToolbar from "../components/TodayToolbar";
import { TodayVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.today;

// "Celular · Hoje": the title opens the sections sheet, the date and its arrows, the progress on top, the toolbar,
// the sections and the collapsed rows "Done and skipped · N" (inside the body) and "Next days · N" that open in place.
function Compact({ vm }: AdaptiveViewProps<TodayVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const hasNext = vm.isToday && vm.next.length > 0;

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
      scrollRef={vm.scrollRef}
      testID={ids.screen}
    >
      <View style={styles.screen}>
        <SectionHeader section="today" />
        <DayNav
          canGoNext={vm.canGoNext}
          canGoPrev={vm.canGoPrev}
          dateLabel={vm.dateLabel}
          isToday={vm.isToday}
          onBackToToday={vm.backToToday}
          onNext={vm.onNext}
          onPrev={vm.onPrev}
        />
        <ProgressCard
          done={vm.progress.done}
          skipped={vm.progress.skipped}
          today={vm.isToday}
          total={vm.progress.total}
        />
        {vm.banner ? (
          <Callout testID={ids.banner} tone="accent">
            <Text.Body value={t("routines.today.futureNote")} />
          </Callout>
        ) : null}
        <TodayToolbar
          chips={vm.chips}
          group={vm.group}
          onGroupChange={vm.onGroupChange}
          onlyMine={vm.onlyMine}
          onOnlyMineChange={vm.onOnlyMineChange}
          onOwnerChange={vm.onOwnerChange}
          ownerFilter={vm.ownerFilter}
        />
        <TodayBody compact vm={vm} />
        {hasNext ? (
          <TodaySection
            collapsible={{
              onToggle: vm.onToggleNext,
              open: vm.nextOpen,
              toggleTestID: ids.nextToggle,
            }}
            title={vm.nextTitle}
          >
            <NextDaysCard
              bare
              items={vm.next}
              onDoNow={vm.onDoNow}
              title={vm.nextTitle}
            />
          </TodaySection>
        ) : null}
      </View>
    </Screen>
  );
}

export default Compact;
