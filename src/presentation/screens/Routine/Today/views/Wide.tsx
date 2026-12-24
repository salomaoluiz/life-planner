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
import TodayToolbar from "../components/TodayToolbar";
import { TodayVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.today;
const SCREEN_MAX_WIDTH = 1120;

// "Web · Hoje": the list on the left (toolbar, previous days, the groups, done and skipped, week goal) and the side
// column with the progress, the next days and their hint; on a narrow tablet the side column wraps under the list.
function Wide({ vm }: AdaptiveViewProps<TodayVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const hasNext = vm.isToday && vm.next.length > 0;

  const progress = (
    <ProgressCard
      done={vm.progress.done}
      skipped={vm.progress.skipped}
      today={vm.isToday}
      total={vm.progress.total}
    />
  );
  const nextDays = hasNext ? (
    <NextDaysCard items={vm.next} onDoNow={vm.onDoNow} title={vm.nextTitle} />
  ) : null;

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
      scrollRef={vm.scrollRef}
      testID={ids.screen}
    >
      <View style={styles.screen}>
        <SectionHeader
          actions={
            <DayNav
              canGoNext={vm.canGoNext}
              canGoPrev={vm.canGoPrev}
              dateLabel={vm.dateLabel}
              isToday={vm.isToday}
              onBackToToday={vm.backToToday}
              onNext={vm.onNext}
              onPrev={vm.onPrev}
            />
          }
          section="today"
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
        <View style={styles.columns}>
          <View style={styles.main}>
            <TodayBody compact={false} vm={vm} />
          </View>
          <View style={styles.side}>
            {progress}
            {nextDays}
            <Text.Caption
              tone="secondary"
              value={t("routines.today.rulesHint")}
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}

export default Wide;
