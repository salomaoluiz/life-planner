import { View } from "react-native";

import { ErrorState } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { RoutineOverdueVM } from "@screens/Routine/Overdue/hooks";
import routineTestIds from "@screens/Routine/testIds";

export interface OverdueGateProps {
  children: React.ReactNode;
  vm: RoutineOverdueVM;
}

const ids = routineTestIds.overdue;

// The states every layout shares: an error with retry and the loading skeleton. Otherwise the layout's own content.
function OverdueGate({ children, vm }: OverdueGateProps) {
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

  if (vm.isLoading) {
    return (
      <View testID={ids.loading}>
        <Skeleton.Card />
        <Skeleton.Card />
      </View>
    );
  }

  return <>{children}</>;
}

export default OverdueGate;
