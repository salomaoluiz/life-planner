import { Badge } from "@components";
import { useTranslation } from "@presentation/i18n";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";

interface Props {
  name?: string;
}

// Spec 144 rule 7: the forms opened from a trip show it locked; nothing in the form changes it.
function TripLockedChip({ name }: Props) {
  const { t } = useTranslation();

  if (!name) {
    return null;
  }

  return (
    <Badge
      icon="lock-outline"
      label={t("financial.transactions.form.tripLocked", { name })}
      testID={transactionsTestIds.tripLocked}
      tone="accent"
    />
  );
}

export default TripLockedChip;
