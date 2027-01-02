import { StyleSheet, View } from "react-native";

import { Button, ChipGroup, Text, TextField } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { GoalEntryVM } from "../hooks";

const ids = routineTestIds.goal;

// The day pills, the amount with its unit and the quick chips (Wide: the left column; Compact: the chips and "Other value").
function DayAndAmount({ compact, vm }: { compact: boolean; vm: GoalEntryVM }) {
  const { t } = useTranslation();
  const { colors, spacing } = useKitTheme();
  const styles = StyleSheet.create({
    amount: { alignItems: "flex-start", flexDirection: "row", gap: spacing.sm },
    chips: { flexDirection: "row", gap: spacing.xs },
    field: { flex: 1, maxWidth: compact ? undefined : 200 },
    root: { gap: spacing.md },
    unit: { paddingTop: spacing.lg },
  });
  function hint(text: string) {
    return (
      <Text.Caption
        color={colors.textSecondary}
        size={12}
        value={text}
        weight="600"
      />
    );
  }
  const chips = (
    <View style={styles.chips}>
      {vm.chips.map((chip, index) => (
        <Button.Secondary
          disabled={!vm.canLog}
          key={chip.amount}
          label={chip.label}
          onPress={() => vm.onAddChip(chip.amount)}
          size={compact ? "cta" : "pick"}
          strong
          style={compact ? { flex: 1 } : undefined}
          testID={ids.modalChip(index)}
        />
      ))}
    </View>
  );
  const amount = (
    <View style={styles.amount}>
      <View style={styles.field}>
        <TextField
          disabled={!vm.canLog}
          error={vm.amountError}
          keyboardType="decimal-pad"
          label={t(
            compact ? "routines.goal.otherValue" : "routines.goal.amountLabel",
          )}
          onChangeText={vm.onAmountChange}
          onSubmitEditing={vm.onSubmit}
          placeholder="0"
          testID={ids.modalAmount}
          value={vm.amountText}
        />
      </View>
      <View style={styles.unit}>
        <Text.BodyStrong value={vm.unit} />
      </View>
    </View>
  );

  if (compact) {
    return (
      <View style={styles.root}>
        {chips}
        {amount}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ChipGroup
        label={t("routines.goal.dayLabel")}
        mode="single"
        onChange={vm.onDayChange}
        options={vm.dayPills.map((pill) => ({
          label: pill.label,
          testID: ids.modalDay(pill.date),
          value: pill.date,
        }))}
        value={vm.selectedDate}
      />
      {hint(t("routines.goal.windowHint"))}
      {amount}
      {chips}
      {hint(
        [
          vm.integerOnly
            ? t("routines.goal.integerOnly", { unit: vm.unitWord })
            : "",
          t("routines.goal.canExceed"),
        ]
          .filter(Boolean)
          .join(" "),
      )}
    </View>
  );
}

export default DayAndAmount;
