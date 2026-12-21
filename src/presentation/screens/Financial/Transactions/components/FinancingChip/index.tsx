import { router } from "expo-router";

import { Badge, Touchable } from "@components";
import { useTranslation } from "@presentation/i18n";
import { financingDetailPath } from "@screens/Financial/Financing/models/financingFormat";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";

interface Props {
  icon?: string;
  id: string;
  name: string;
}

// Spec 167 FR 25: the financing a payment row belongs to, next to the tags; tapping it opens the financing.
function FinancingChip({ icon, id, name }: Props) {
  const { t } = useTranslation();

  return (
    <Touchable
      accessibilityLabel={t("financial.financing.chip", { name })}
      accessibilityRole="link"
      onPress={() => router.push(financingDetailPath(id) as never)}
      testID={transactionsTestIds.financingChip}
    >
      <Badge icon={icon ?? "home-city-outline"} label={name} tone="accent" />
    </Touchable>
  );
}

export default FinancingChip;
