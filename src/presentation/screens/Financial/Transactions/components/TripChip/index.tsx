import { router } from "expo-router";

import { Badge, Touchable } from "@components";
import { useTranslation } from "@presentation/i18n";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";

interface Props {
  icon: string;
  id: string;
  name: string;
}

// Spec 144 rule 20: the trip a row belongs to, after the tags; tapping it opens the trip.
function TripChip({ icon, id, name }: Props) {
  const { t } = useTranslation();

  return (
    <Touchable
      accessibilityLabel={t("financial.transactions.tripChip", { name })}
      accessibilityRole="link"
      onPress={() => router.push(`/travel/trip/${id}` as never)}
      testID={transactionsTestIds.tripChip}
    >
      <Badge icon={icon} label={name} tone="accent" />
    </Touchable>
  );
}

export default TripChip;
