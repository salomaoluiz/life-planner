import { View } from "react-native";

import { FieldShell, Text, WeightPicker } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { ROUTINE_WEIGHTS } from "@domain/services/routine/routineWeight";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import routineTestIds from "@screens/Routine/testIds";

export interface WeightFieldProps {
  // The phone shows the number only and the selected label under the row; the web shows the label in each tile.
  compact: boolean;
  onChange: (weight: number) => void;
  value: number;
}

const ids = routineTestIds.taskForm;

function labelKey(weight: number): TranslationKeys {
  return `routines.tasks.form.weight.${weight}` as TranslationKeys;
}

// Spec 176 FR 11: "Weight" with the five radios 1-5 and the helper. Family routines only.
function WeightField({ compact, onChange, value }: WeightFieldProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const labels = ROUTINE_WEIGHTS.map((weight) => t(labelKey(weight)));

  return (
    <FieldShell
      helper={t("routines.tasks.form.weight.hint")}
      label={t("routines.tasks.form.weight.label")}
    >
      <View style={{ gap: spacing.xs }}>
        <WeightPicker
          accessibilityLabel={t("routines.tasks.form.weight.a11y")}
          labels={labels}
          layout={compact ? "row" : "tiles"}
          onChange={onChange}
          radioLabel={(weight) =>
            t("routines.tasks.form.weight.selected", {
              label: labels[weight - 1],
              weight,
            })
          }
          testID={ids.weight}
          value={value}
        />
        {compact ? (
          <Text.BodyStrong
            tone="accent"
            value={t("routines.tasks.form.weight.selected", {
              label: labels[value - 1],
              weight: value,
            })}
          />
        ) : null}
      </View>
    </FieldShell>
  );
}

export default WeightField;
