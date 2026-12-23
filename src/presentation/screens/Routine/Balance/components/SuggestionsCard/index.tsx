import { View } from "react-native";

import { Card, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import {
  BalanceUI,
  SuggestionUI,
} from "@screens/Routine/Balance/models/BalanceUIModel";
import useStyles, { PHONE, WEB } from "@screens/Routine/Balance/styles";
import routineTestIds from "@screens/Routine/testIds";

import SuggestionCard from "./SuggestionCard";

export interface SuggestionsCardProps {
  compact: boolean;
  disabled: boolean;
  onApply: (suggestion: SuggestionUI) => void;
  ui: BalanceUI;
}

const ids = routineTestIds.balance;

// Spec 176 FR 8, 13: up to three one-tap suggestions, or why there is none, and the footnote. The kit chip-style id is
// a wrapper view (`routines.balance.suggestions`).
function SuggestionsCard(props: SuggestionsCardProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { compact, ui } = props;

  if (!ui.showSuggestions) {
    return null;
  }

  return (
    <Card
      cornerRadius={compact ? PHONE.cardRadius : WEB.cardRadius}
      padding={compact ? "md" : "lg"}
    >
      <View style={styles.section} testID={ids.suggestions}>
        <Text.BodyStrong value={t("routines.balance.suggestions")} />
        {ui.suggestions.map((suggestion) => (
          <SuggestionCard
            compact={compact}
            disabled={props.disabled}
            key={suggestion.taskId}
            onApply={props.onApply}
            suggestion={suggestion}
          />
        ))}
        {ui.emptyReason ? (
          <Text.Body
            testID={ids.suggestionsEmpty}
            tone="secondary"
            value={t(
              ui.emptyReason === "balanced"
                ? "routines.balance.emptyBalanced"
                : "routines.balance.emptyNoMove",
            )}
          />
        ) : null}
        <Text.Caption tone="secondary" value={t("routines.balance.footer")} />
      </View>
    </Card>
  );
}

export default SuggestionsCard;
