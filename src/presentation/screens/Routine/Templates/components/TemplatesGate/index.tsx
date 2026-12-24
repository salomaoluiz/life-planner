import { View } from "react-native";

import { ErrorState } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { TemplatesVM } from "@screens/Routine/Templates/hooks";
import routineTestIds from "@screens/Routine/testIds";

export interface TemplatesGateProps {
  children: React.ReactNode;
  vm: TemplatesVM;
}

const ids = routineTestIds.templates;
const SKELETONS = 6;

// The states every layout shares: an error with retry (`routines.templates.error`) and six card skeletons.
function TemplatesGate({ children, vm }: TemplatesGateProps) {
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
        {Array.from({ length: SKELETONS }, (_, index) => (
          <Skeleton.Card key={index} />
        ))}
      </View>
    );
  }

  return <>{children}</>;
}

export default TemplatesGate;
