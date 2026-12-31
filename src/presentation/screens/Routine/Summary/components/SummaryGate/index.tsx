import { View } from "react-native";

import { EmptyState, ErrorState } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { RoutineSummaryVM } from "@screens/Routine/Summary/hooks";
import routineTestIds from "@screens/Routine/testIds";

export interface SummaryGateProps {
  children: React.ReactNode;
  vm: RoutineSummaryVM;
}

const ids = routineTestIds.summary;

// The states both layouts share: an error with retry, the loading skeleton and "Create a routine to see the summary" (FR 20);
// otherwise the layout's own content.
function SummaryGate({ children, vm }: SummaryGateProps) {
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

  if (vm.isLoading || !vm.model) {
    return (
      <View testID={ids.loading}>
        <Skeleton.Card />
        <Skeleton.Card />
        <Skeleton.Card />
      </View>
    );
  }

  if (vm.model.states.noRoutines) {
    return (
      <EmptyState
        actionLabel={t("routines.summary.empty.action")}
        icon="chart-box-outline"
        message=""
        onAction={vm.onCreate}
        testID={ids.empty}
        title={t("routines.summary.empty.noRoutines")}
      />
    );
  }

  return <>{children}</>;
}

export default SummaryGate;
