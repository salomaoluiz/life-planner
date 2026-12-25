import { ReactNode } from "react";
import { View } from "react-native";

import { ErrorState } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { MaintenanceVM } from "../hooks";
import EmptyMaintenance from "./EmptyMaintenance";

export interface MaintenanceGateProps {
  children: ReactNode;
  vm: MaintenanceVM;
}

const ids = routineTestIds.maintenance;

// The states every layout shares: loading, an error with retry and the empty state (nothing is maintenance yet). Otherwise
// the layout's own content.
function MaintenanceGate({ children, vm }: MaintenanceGateProps) {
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

  if (vm.emptyAll) {
    return <EmptyMaintenance vm={vm} />;
  }

  return <>{children}</>;
}

export default MaintenanceGate;
