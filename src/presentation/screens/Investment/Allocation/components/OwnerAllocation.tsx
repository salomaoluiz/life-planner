import { View } from "react-native";

import {
  EmptyState,
  ErrorState,
  ReadOnlyNotice,
  StatusBanner,
  Text,
  Toast,
} from "@components";
import { useTranslation } from "@presentation/i18n";

import { useOwnerAllocationViewModel } from "../hooks";
import useStyles from "../styles";
import allocationTestIds from "../testIds";
import ScoresCard from "./ScoresCard";
import SimulatorCard from "./SimulatorCard";
import TargetsCard from "./TargetsCard";

// Spec 139: the allocation of one owner (targets, scores, simulator). "All" stacks one per owner, each with its title.
function OwnerAllocation(props: { ownerId: string; title?: string }) {
  const vm = useOwnerAllocationViewModel(props.ownerId);
  const { styles } = useStyles();
  const { t } = useTranslation();
  const data = vm.allocation.data;

  function renderBody() {
    if (vm.allocation.status === "error" && !data) {
      return (
        <ErrorState
          message={t("investment.allocation.error")}
          onRetry={vm.onRetry}
          retryLabel={t("investment.allocation.retry")}
          testID={allocationTestIds.errorRetry}
        />
      );
    }
    if (!data) {
      return null;
    }
    if (vm.isEmpty || !vm.hasTargets) {
      return (
        <View style={styles.blocks}>
          <EmptyState
            actionLabel={t("investment.allocation.empty.action")}
            icon="scale-balance"
            message={t("investment.allocation.empty.description")}
            onAction={vm.onEditTargets}
            testID={allocationTestIds.empty}
            title={t("investment.allocation.empty.title")}
          />
          {data.assets.length > 0 ? <ScoresCard vm={vm} /> : null}
        </View>
      );
    }

    return (
      <View style={styles.blocks}>
        {data.quotes.stale ? (
          <StatusBanner
            message={t("investment.allocation.stale")}
            testID={allocationTestIds.staleQuotes}
          />
        ) : null}
        <View style={styles.columns}>
          <View style={styles.column}>
            <TargetsCard vm={vm} />
            <ScoresCard vm={vm} />
          </View>
          <SimulatorCard vm={vm} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.blocks}>
      {props.title ? (
        <Text.Heading
          testID={allocationTestIds.ownerTitle(props.ownerId)}
          value={props.title}
        />
      ) : null}
      {vm.readOnlyScope.readOnly ? (
        <ReadOnlyNotice message={t("family.archived.banner")} />
      ) : null}
      {renderBody()}
      <Toast
        icon="lock-outline"
        message={t("family.archived.readOnly")}
        onHide={vm.readOnlyScope.onToastHide}
        visible={vm.readOnlyScope.toastVisible}
      />
    </View>
  );
}

export default OwnerAllocation;
