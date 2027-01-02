import { View } from "react-native";

import { ChipGroup, SwitchCard, Text, TextField } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { RoutineGoalUnit } from "@domain/entities/routine/RoutineGoalEntities";
import { useTranslation } from "@presentation/i18n";
import {
  capitalize,
  GOAL_UNIT_CHOICES,
  goalUnitText,
} from "@screens/Routine/models/goalUnitText";
import routineTestIds from "@screens/Routine/testIds";

export interface GoalFieldsProps {
  amount: string;
  // "RANGE" | "SCALE" | null: what is wrong with the typed amount (the unit takes no decimals, or the value is out of range).
  amountError: "RANGE" | "SCALE" | null;
  changeHint: boolean;
  compact: boolean;
  labelError: boolean;
  onAmountChange: (text: string) => void;
  onStepChange: (text: string) => void;
  onToggle: (value: boolean) => void;
  onUnitChange: (unit: RoutineGoalUnit) => void;
  onUnitLabelChange: (text: string) => void;
  // A family routine: the switch is off and says why.
  personalOnly: boolean;
  step: string;
  stepError: "RANGE" | "SCALE" | null;
  unit: RoutineGoalUnit;
  unitChanged: boolean;
  unitLabel: string;
  value: boolean;
}

const ids = routineTestIds.taskForm;

// Spec 191 FR 1 (artboard "Web · Meta de quantidade no formulário da tarefa"): the "Quantity goal" card with its switch, the
// goal per day, the button step, the unit chips ("Other…" dashed with a 20 character name) and the scale hint; on an edit,
// "Changing the goal later" says it applies from today on.
function GoalFields(props: GoalFieldsProps) {
  const { t } = useTranslation();
  const { colors, spacing } = useKitTheme();
  const unitWord = capitalize(goalUnitText(t, { unit: props.unit }, 2));

  function inlineError(reason: "RANGE" | "SCALE" | null) {
    if (reason === "SCALE") {
      return t("routines.goal.integerOnly", { unit: unitWord });
    }

    return reason === "RANGE" ? t("routines.errors.GOAL_INVALID") : undefined;
  }

  function hint(text: string, testID?: string) {
    return (
      <Text.Caption
        color={colors.textSecondary}
        size={12}
        testID={testID}
        value={text}
        weight="600"
      />
    );
  }

  const fields = props.value ? (
    <View style={{ gap: spacing.md }}>
      <View
        style={{
          flexDirection: props.compact ? "column" : "row",
          gap: spacing.sm,
        }}
      >
        <View style={{ flex: 1 }}>
          <TextField
            error={inlineError(props.amountError)}
            keyboardType="decimal-pad"
            label={t("routines.goal.amount")}
            onChangeText={props.onAmountChange}
            testID={ids.goalAmount}
            value={props.amount}
          />
        </View>
        <View style={{ flex: 1 }}>
          <TextField
            error={inlineError(props.stepError)}
            keyboardType="decimal-pad"
            label={t("routines.goal.step")}
            onChangeText={props.onStepChange}
            testID={ids.goalStep}
            value={props.step}
          />
        </View>
      </View>
      <ChipGroup
        label={t("routines.goal.unitTitle")}
        mode="single"
        onChange={(unit) => props.onUnitChange(unit as RoutineGoalUnit)}
        options={GOAL_UNIT_CHOICES.map((unit) => ({
          dashed: unit === "CUSTOM",
          label:
            unit === "CUSTOM"
              ? t("routines.goal.unit.CUSTOM_other")
              : goalUnitText(t, { unit }, 2),
          testID: ids.goalUnit(unit),
          value: unit,
        }))}
        value={props.unit}
      />
      {props.unit === "CUSTOM" ? (
        <TextField
          error={
            props.labelError ? t("routines.errors.GOAL_INVALID") : undefined
          }
          label={t("routines.goal.unitLabel")}
          maxLength={20}
          onChangeText={props.onUnitLabelChange}
          testID={ids.goalUnitLabel}
          value={props.unitLabel}
        />
      ) : null}
      {hint(t("routines.goal.scaleHint"))}
      {props.changeHint
        ? hint(
            [
              t("routines.goal.changeHint"),
              props.unitChanged ? t("routines.goal.unitChangeWarning") : "",
            ]
              .filter(Boolean)
              .join(" "),
            ids.goalChangeHint,
          )
        : null}
    </View>
  ) : null;

  return (
    <SwitchCard
      body={
        props.personalOnly
          ? t("routines.goal.personalOnly")
          : t("routines.goal.sectionHint")
      }
      compact={props.compact}
      disabled={props.personalOnly}
      disabledReason={t("routines.goal.personalOnly")}
      onToggle={props.onToggle}
      testID={ids.goalSwitch}
      title={t("routines.goal.section")}
      value={props.value}
    >
      {fields}
    </SwitchCard>
  );
}

export default GoalFields;
