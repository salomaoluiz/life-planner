import { View } from "react-native";

import { Button, PercentRing, ProgressBar, Text, Touchable } from "@components";
import { useTranslation } from "@presentation/i18n";
import useIsOnline from "@screens/Routine/hooks/useIsOnline";
import { OccurrenceUI } from "@screens/Routine/models/OccurrenceUIModel";
import routineTestIds from "@screens/Routine/testIds";

import useStyles from "./styles";

export interface HabitProgressRowProps {
  // Phone: the name and the bar open the sheet, one big "+step" button (no Undo / Other value).
  compact: boolean;
  model: OccurrenceUI;
  onAdd: (model: OccurrenceUI) => void;
  onOther: (model: OccurrenceUI) => void;
  onUndo: (model: OccurrenceUI) => void;
}

const ids = routineTestIds.today;

// Spec 191 FR 16 (artboards "Web · Hoje com hábitos" and "Celular · Hoje e folha de registro"): the ring with the percent, the
// name with "5 de 8 copos" (+ "feita" / "Parcial"), the bar, the meta line and the buttons "Desfazer", "Outro valor" and
// "+passo" (44 px). The menu, the comments badge and the avatars are the row's.
function HabitProgressRow(props: HabitProgressRowProps) {
  const { model } = props;
  const { goal } = model;
  const { t } = useTranslation();
  const online = useIsOnline();
  const { styles } = useStyles();

  if (!goal) {
    return null;
  }

  const blocked = model.readOnly || !online || model.state === "SKIPPED";
  const bar = (
    <ProgressBar
      accessibilityLabel={goal.progress}
      progress={goal.pct / 100}
      testID={ids.goalBar(model.taskId, model.dueDate)}
      thin={props.compact}
      tone={goal.tone}
    />
  );
  const text = (
    <>
      <View style={styles.head}>
        <Text.BodyStrong
          numberOfLines={2}
          tone={goal.done ? "secondary" : undefined}
          value={model.name}
        />
        <Text.Caption
          testID={ids.goalProgress(model.taskId, model.dueDate)}
          tone={goal.tone === "accent" ? "secondary" : goal.tone}
          value={goal.progress}
          weight="700"
        />
      </View>
      <View style={styles.bar}>{bar}</View>
      {props.compact ? null : (
        <Text.Caption numberOfLines={2} tone="secondary" value={goal.meta} />
      )}
    </>
  );
  const add = (
    <Button.Primary
      accessibilityLabel={goal.addLabel}
      disabled={blocked}
      label={goal.stepLabel}
      onPress={() => props.onAdd(model)}
      size={props.compact ? "cta" : "row"}
      strong
      testID={ids.goalAdd(model.taskId)}
    />
  );

  if (props.compact) {
    return (
      <View style={styles.rootCompact} testID={ids.goalRow(model.taskId)}>
        <Touchable
          accessibilityHint={t("routines.goal.dayEntries")}
          accessibilityLabel={`${model.name}, ${goal.progress}`}
          accessibilityRole="button"
          disabled={blocked}
          onPress={() => props.onOther(model)}
          style={styles.tap}
          testID={ids.goalOther(model.taskId)}
        >
          {text}
        </Touchable>
        {add}
      </View>
    );
  }

  return (
    <View style={styles.root} testID={ids.goalRow(model.taskId)}>
      <PercentRing percent={goal.pct} tone={goal.tone} />
      <View style={styles.body}>{text}</View>
      <View style={styles.actions}>
        <Button.Secondary
          accessibilityLabel={t("routines.goal.undoA11y")}
          disabled={blocked || !goal.hasEntries}
          label={t("routines.goal.undo")}
          onPress={() => props.onUndo(model)}
          size="mark"
          strong
          testID={ids.goalUndo(model.taskId)}
        />
        <Button.Outline
          accessibilityLabel={t("routines.goal.otherA11y")}
          disabled={blocked}
          label={t("routines.goal.otherValue")}
          onPress={() => props.onOther(model)}
          size="mark"
          strong
          testID={ids.goalOther(model.taskId)}
        />
        {add}
      </View>
    </View>
  );
}

export default HabitProgressRow;
