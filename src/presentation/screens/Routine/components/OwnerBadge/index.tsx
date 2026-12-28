import { Badge } from "@components";
import { useTranslation } from "@presentation/i18n";

export interface OwnerBadgeProps {
  // The family name; "" for a personal routine (the API never sends the user's own name).
  name: string;
  readOnly?: boolean;
  testID?: string;
}

// Spec 173 FR 21: "Personal" or the family name; an archived family says so.
function OwnerBadge({ name, readOnly, testID }: OwnerBadgeProps) {
  const { t } = useTranslation();
  const label = readOnly
    ? t("routines.archived.family")
    : name || t("routines.form.personal");

  return (
    <Badge
      label={label}
      testID={testID}
      tone={readOnly ? "warning" : "neutral"}
    />
  );
}

export default OwnerBadge;
