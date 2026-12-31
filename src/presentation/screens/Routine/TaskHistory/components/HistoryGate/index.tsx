import { View } from "react-native";

import { ErrorState } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { RoutineTaskHistoryVM } from "@screens/Routine/TaskHistory/hooks";
import routineTestIds from "@screens/Routine/testIds";

export interface HistoryGateProps {
  children: React.ReactNode;
  vm: RoutineTaskHistoryVM;
}

const ids = routineTestIds.history;

// The states both layouts share: an error with retry and the loading skeleton; otherwise the layout's own content.
function HistoryGate({ children, vm }: HistoryGateProps) {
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
      </View>
    );
  }

  return <>{children}</>;
}

export default HistoryGate;
