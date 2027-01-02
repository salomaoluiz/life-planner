import { View } from "react-native";

import { Button, Card, EmptyState, ErrorState, Text } from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { PointsVM } from "@screens/Routine/Points/hooks/usePointsViewModel";
import useStyles from "@screens/Routine/Points/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface PointsGateProps {
  children: React.ReactNode;
  vm: PointsVM;
}

const ids = routineTestIds.points;

// The states every layout shares: loading, an error with retry, a user with no family (a link to the list), and a
// family with points off: the intro card with "Turn on for <family>" (FR 3). Otherwise the layout's own content.
function PointsGate({ children, vm }: PointsGateProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  if (vm.noFamily) {
    return (
      <EmptyState
        actionLabel={t("routines.balance.emptyLink")}
        icon="star-circle-outline"
        message={t("routines.balance.emptyHint")}
        onAction={vm.onEmptyLink}
        testID={routineTestIds.balance.empty}
        title={t("routines.balance.empty")}
      />
    );
  }

  if (vm.isError) {
    return (
      <ErrorState
        message={t("routines.points.error")}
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

  if (!vm.ui.enabled) {
    return (
      <Card padding="md" testID={ids.intro}>
        <View style={styles.section}>
          <Text.Heading
            size={16}
            value={t("routines.points.intro.title")}
            weight="800"
          />
          <Text.Body size={14} value={t("routines.points.intro.text")} />
          {vm.ui.readOnly ? null : (
            <View style={styles.actionRow}>
              <Button.Primary
                disabled={vm.busy}
                label={t("routines.points.intro.enable", {
                  family: vm.familyName,
                })}
                onPress={vm.onEnable}
                size="row"
                strong
                testID={ids.enable}
              />
            </View>
          )}
        </View>
      </Card>
    );
  }

  return <>{children}</>;
}

export default PointsGate;
