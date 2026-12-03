import { View } from "react-native";

import { AdaptiveViewProps, ChipGroup, EmptyState, Screen } from "@components";
import { useTranslation } from "@presentation/i18n";
import { translateChoices } from "@screens/Financial/models/ownerOptions";
import { INVESTMENT_OVERVIEW_MAX_WIDTH } from "@screens/Investment/constants";
import SectionHeader from "@screens/Investment/Layout/components/SectionHeader";

import OwnerAllocation from "../components/OwnerAllocation";
import { AllocationVM } from "../hooks";
import useStyles from "../styles";
import allocationTestIds from "../testIds";

function Wide({ vm }: AdaptiveViewProps<AllocationVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const choices = translateChoices(vm.ownerChoices, t);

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
          options={choices}
          testID={allocationTestIds.ownerFilter}
          value={vm.ownerFilter}
        />
        {vm.ownerIds.length === 0 ? (
          <EmptyState
            icon="account-outline"
            message={t("investment.allocation.pickOwnerDescription")}
            testID={allocationTestIds.pickOwner}
            title={t("investment.allocation.pickOwner")}
          />
        ) : null}
        {vm.ownerIds.map((ownerId) => (
          <OwnerAllocation
            key={ownerId}
            ownerId={ownerId}
            title={
              vm.showOwnerTitle
                ? choices.find((choice) => choice.value === ownerId)?.label
                : undefined
            }
          />
        ))}
      </View>
    </Screen>
  );
}

export default Wide;
