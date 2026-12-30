import { View } from "react-native";

import { EmptyState, ErrorState } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";
import { RoutineWeekVM } from "@screens/Routine/Week/hooks";

export interface WeekGateProps {
  children: React.ReactNode;
  vm: RoutineWeekVM;
}

const ids = routineTestIds.week;

// The states every layout shares: loading, an error with retry, a week with nothing (a link to Routines) and a filter
// that hides everything ("Clear filter"). Otherwise the layout's own content.
function WeekGate({ children, vm }: WeekGateProps) {
  const { t } = useTranslation();

  if (vm.errorKey) {
    return (
      <ErrorState
        message={t(vm.errorKey)}
        onRetry={vm.onRetry}
        retryLabel={t("common.actions.tryAgain")}
        testID={ids.error}
      />
    );
  }

  if (vm.isLoading || !vm.grid) {
    return (
      <View testID={ids.loading}>
        <Skeleton.Card />
        <Skeleton.Card />
      </View>
    );
  }

  if (vm.isEmpty) {
    return (
      <EmptyState
        actionLabel={t("routines.week.emptyAction")}
        icon="calendar-week"
        message={t("routines.week.emptyHint")}
        onAction={vm.onEmptyLink}
        testID={ids.empty}
        title={t("routines.week.empty")}
      />
    );
  }

  if (vm.isFilteredEmpty) {
    return (
      <EmptyState
        actionLabel={t("routines.week.clearFilter")}
        icon="filter-off-outline"
        message={t("routines.week.emptyFilteredHint")}
        onAction={vm.onClearFilter}
        testID={ids.emptyFiltered}
        title={t("routines.week.emptyFiltered")}
      />
    );
  }

  return <>{children}</>;
}

export default WeekGate;
