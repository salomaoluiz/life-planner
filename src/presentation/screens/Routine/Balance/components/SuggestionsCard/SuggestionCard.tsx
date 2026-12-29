import { StyleSheet, View } from "react-native";

import { Button, Card, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { useTheme } from "@presentation/theme";
import { SuggestionUI } from "@screens/Routine/Balance/models/BalanceUIModel";
import { WEB } from "@screens/Routine/Balance/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface SuggestionCardProps {
  compact: boolean;
  disabled: boolean;
  onApply: (suggestion: SuggestionUI) => void;
  suggestion: SuggestionUI;
}

// "Move <task> from A to B" with the task in bold, its weight line and "Difference: 16 → 9 pts" with Apply. Apply has
// the whole sentence as its accessible name.
function SuggestionCard(props: SuggestionCardProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { sizes } = theme;
  const { compact, suggestion } = props;
  const sentence = t("routines.balance.move", {
    from: suggestion.from,
    task: suggestion.task,
    to: suggestion.to,
  });
  const at = sentence.indexOf(suggestion.task);
  const styles = StyleSheet.create({
    actions: {
      alignItems: "center",
      flexDirection: "row",
      gap: sizes.spacing.xs + 2,
    },
    body: { gap: compact ? sizes.spacing.xs : 10 },
    diff: { flex: 1 },
  });
  const apply = (
    <Button.Primary
      accessibilityLabel={suggestion.a11y}
      disabled={props.disabled}
      fullWidth={compact}
      label={t("routines.balance.apply")}
      onPress={() => props.onApply(suggestion)}
      size="sm"
      testID={routineTestIds.balance.suggestionApply(suggestion.taskId)}
    />
  );

  return (
    <Card cornerRadius={WEB.rowRadius} padding="sm">
      <View style={styles.body}>
        <Text.Body>
          {at < 0 ? (
            sentence
          ) : (
            <>
              {sentence.slice(0, at)}
              <Text.BodyStrong value={suggestion.task} />
              {sentence.slice(at + suggestion.task.length)}
            </>
          )}
        </Text.Body>
        <Text.Caption
          tone="secondary"
          value={compact ? suggestion.metaShort : suggestion.meta}
        />
        {compact ? (
          apply
        ) : (
          <View style={styles.actions}>
            <View style={styles.diff}>
              <Text.Caption tone="income" value={suggestion.diff} />
            </View>
            {apply}
          </View>
        )}
      </View>
    </Card>
  );
}

export default SuggestionCard;
