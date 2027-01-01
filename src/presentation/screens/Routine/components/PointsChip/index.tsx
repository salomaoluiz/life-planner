import { Badge, Text } from "@components";
import { useTranslation } from "@presentation/i18n";

export interface PointsChipProps {
  compact?: boolean;
  // The row is marked DONE: the green "+N" chip instead of the grey "N pts".
  done: boolean;
  points?: number;
  testID?: string;
}

// Spec 189 FR 23: "N pts" in grey before the mark, the green "+N" chip after a DONE; nothing without points (a personal
// task or a family with points off). The value is also in the accessibility label, never only a colour.
function PointsChip({ compact, done, points, testID }: PointsChipProps) {
  const { t } = useTranslation();

  if (points === undefined) {
    return null;
  }

  if (done) {
    return (
      <Badge
        accessibilityLabel={t("routines.points.row.plusA11y", {
          count: points,
        })}
        label={t("routines.points.row.plus", { count: points })}
        size={compact ? "compact" : "default"}
        testID={testID}
        tone="income"
        variant="soft"
      />
    );
  }

  return (
    <Text.Caption
      size={12}
      testID={testID}
      tone="secondary"
      value={t("routines.points.row.pts", { count: points })}
      weight="800"
    />
  );
}

export default PointsChip;
