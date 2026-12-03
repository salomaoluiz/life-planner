import { View } from "react-native";

import {
  AdaptiveViewProps,
  ChipGroup,
  EmptyState,
  ErrorState,
  ReadOnlyNotice,
  Screen,
  StatusBanner,
  Toast,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import { translateChoices } from "@screens/Financial/models/ownerOptions";
import { INVESTMENT_OVERVIEW_MAX_WIDTH } from "@screens/Investment/constants";
import SectionHeader from "@screens/Investment/Layout/components/SectionHeader";

import ScoresCard from "../components/ScoresCard";
import SimulatorCard from "../components/SimulatorCard";
import TargetsCard from "../components/TargetsCard";
import { AllocationVM } from "../hooks";
import useStyles from "../styles";
import allocationTestIds from "../testIds";

function Wide({ vm }: AdaptiveViewProps<AllocationVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const data = vm.allocation.data;

  function renderBody() {
    if (vm.needsOwner) {
      return (
        <EmptyState
          icon="account-outline"
          message={t("investment.allocation.pickOwnerDescription")}
          testID={allocationTestIds.pickOwner}
          title={t("investment.allocation.pickOwner")}
        />
      );
    }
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
    <Screen
      maxWidth={INVESTMENT_OVERVIEW_MAX_WIDTH}
      scroll
      testID={allocationTestIds.screen}
    >
      <SectionHeader section="allocation" testID={allocationTestIds.section} />
      <View style={styles.blocks}>
        <ChipGroup
          layout="scroll"
          mode="single"
          onChange={vm.onOwnerFilterChange}
          options={translateChoices(vm.ownerChoices, t)}
          testID={allocationTestIds.ownerFilter}
          value={vm.ownerFilter}
        />
        {vm.readOnlyScope.readOnly ? (
          <ReadOnlyNotice message={t("family.archived.banner")} />
        ) : null}
        {renderBody()}
      </View>
      <Toast
        icon="lock-outline"
        message={t("family.archived.readOnly")}
        onHide={vm.readOnlyScope.onToastHide}
        visible={vm.readOnlyScope.toastVisible}
      />
    </Screen>
  );
}

export default Wide;
