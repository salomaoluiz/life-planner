import { View } from "react-native";

import { EmptyState, ErrorState } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { BalanceVM } from "@screens/Routine/Balance/hooks";
import routineTestIds from "@screens/Routine/testIds";

export interface BalanceGateProps {
  children: React.ReactNode;
  vm: BalanceVM;
}

const ids = routineTestIds.balance;

// The states every layout shares: loading, an error with retry and a family with no task this week (a link to the
// Routines list). Otherwise the layout's own content.
function BalanceGate({ children, vm }: BalanceGateProps) {
  const { t } = useTranslation();

  if (vm.isError) {
    return (
      <ErrorState
        message={t("routines.balance.error")}
        onRetry={vm.retry}
        retryLabel={t("common.actions.tryAgain")}
        testID={ids.error}
      />
    );
  }

  if (vm.isLoading || !vm.ui) {
    return (
      <View testID={ids.loading}>
        <Skeleton.Card />
        <Skeleton.Card />
      </View>
    );
  }

  if (vm.ui.empty) {
    return (
      <EmptyState
        actionLabel={t("routines.balance.emptyLink")}
        icon="scale-balance"
        message={t("routines.balance.emptyHint")}
        onAction={vm.onEmptyLink}
        testID={ids.empty}
        title={t("routines.balance.empty")}
      />
    );
  }

  return <>{children}</>;
}

export default BalanceGate;
