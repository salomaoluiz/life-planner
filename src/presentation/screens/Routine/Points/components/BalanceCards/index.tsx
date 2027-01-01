import { ScrollView, View } from "react-native";

import { Card, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { PointsMemberUI } from "@screens/Routine/Points/models/PointsUIModel";
import useStyles, { PHONE, WEB } from "@screens/Routine/Points/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface BalanceCardsProps {
  compact: boolean;
  members: PointsMemberUI[];
}

const ids = routineTestIds.points;

// Spec 189 FR 20: one card per accepted member in the order received (you first, then alphabetical); yours is the
// outlined one. Never a position, a medal or a sort by points. A negative balance is red AND stated in words with its hint.
function BalanceCards({ compact, members }: BalanceCardsProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  const cards = members.map((member) => (
    <Card
      accent={member.isMe}
      cornerRadius={compact ? PHONE.cardRadius : WEB.cardRadius}
      key={member.userId}
      padding={compact ? "sm" : "md"}
      testID={ids.member(member.userId)}
    >
      <View style={compact ? styles.balanceSmall : styles.balanceCard}>
        <Text.Caption
          size={compact ? 12 : 13}
          tone="secondary"
          value={member.name}
          weight="800"
        />
        <Text.Heading
          size={compact ? 18 : 22}
          tone={member.negative ? "expense" : "primary"}
          value={member.balanceText}
          weight="800"
        />
        <Text.Caption
          size={compact ? 11 : 12}
          tone="secondary"
          value={member.subText}
          weight="700"
        />
        {member.hint ? (
          <Text.Caption
            size={11}
            tone="expense"
            value={member.hint}
            weight="700"
          />
        ) : null}
      </View>
    </Card>
  ));

  if (compact) {
    return (
      <ScrollView
        accessibilityLabel={t("routines.points.balanceTitle")}
        contentContainerStyle={styles.balanceStrip}
        horizontal
        showsHorizontalScrollIndicator={false}
        testID={ids.balances}
      >
        {cards}
      </ScrollView>
    );
  }

  return (
    <View
      accessibilityLabel={t("routines.points.balanceTitle")}
      style={styles.balances}
      testID={ids.balances}
    >
      {cards}
    </View>
  );
}

export default BalanceCards;
