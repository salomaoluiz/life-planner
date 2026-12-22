import { SegmentedControl } from "@components";
import { GoalItemPanelEntity } from "@domain/entities/financial/GoalEntity";
import { useTranslation } from "@presentation/i18n";

interface Props {
  goal: GoalItemPanelEntity;
  onSelect: (source: { id: string; kind: "ACCOUNT" | "ASSET" }) => void;
  selectedId: string;
}

// Spec 168 FR 16: "Guardar em" lists every source of the goal and switches between the transfer and the investment
// operation modals (the caller keeps the amount and the date).
function GoalDestinationToggle({ goal, onSelect, selectedId }: Props) {
  const { t } = useTranslation();

  if (goal.sources.length < 2) {
    return null;
  }

  return (
    <SegmentedControl
      accessibilityLabel={t("financial.goals.panel.destination")}
      onChange={(value) => {
        const source = goal.sources.find((candidate) => candidate.id === value);

        if (source) {
          onSelect({ id: source.id, kind: source.kind });
        }
      }}
      options={goal.sources.map((source) => ({
        label: source.name,
        testID: `financial.transaction.goalDestination.${source.id}`,
        value: source.id,
      }))}
      value={selectedId}
    />
  );
}

export type { Props as GoalDestinationToggleProps };
export default GoalDestinationToggle;
