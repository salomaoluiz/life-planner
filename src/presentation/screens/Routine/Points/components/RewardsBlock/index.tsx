import { View } from "react-native";

import { Button, Card, Divider, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { PointsRewardUI } from "@screens/Routine/Points/models/PointsUIModel";
import useStyles, { PHONE, WEB } from "@screens/Routine/Points/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface RewardsBlockProps {
  compact: boolean;
  onEdit: (id: string) => void;
  onRedeem: (id: string) => void;
  readOnly: boolean;
  rewards: PointsRewardUI[];
}

const ids = routineTestIds.points;

// Spec 189 FR 12, 13: the family rewards: name, description and the points; "Redeem" when the viewer's available amount
// covers it, else the disabled "N to go" (its text is kept). Anyone edits a reward; the order is the API's.
function RewardsBlock(props: RewardsBlockProps) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = props.compact;

  return (
    <View style={styles.section} testID={ids.rewards}>
      <Text.Heading
        accessibilityRole="header"
        size={compact ? 15 : 16}
        value={t("routines.points.reward.title")}
        weight="800"
      />
      {props.rewards.length === 0 ? (
        <Text.Caption
          size={13}
          tone="secondary"
          value={t("routines.points.reward.empty")}
          weight="700"
        />
      ) : (
        <Card
          cornerRadius={compact ? PHONE.cardRadius : WEB.cardRadius}
          padding="none"
        >
          {props.rewards.map((reward, index) => (
            <View key={reward.id} testID={ids.reward(reward.id)}>
              {index > 0 ? <Divider /> : null}
              <View style={[styles.reward, { paddingHorizontal: 14 }]}>
                <View style={styles.text}>
                  <Text.Body size={14} value={reward.name} weight="800" />
                  <Text.Caption
                    size={12}
                    tone="secondary"
                    value={
                      reward.description
                        ? `${reward.pointsText} · ${reward.description}`
                        : reward.pointsText
                    }
                    weight="700"
                  />
                </View>
                {props.readOnly ? null : (
                  <>
                    <Button.Ghost
                      label={t("routines.points.reward.edit")}
                      onPress={() => props.onEdit(reward.id)}
                      testID={ids.rewardEdit(reward.id)}
                    />
                    <Button.Primary
                      disabled={!reward.canRedeem}
                      label={reward.actionLabel}
                      onPress={() => props.onRedeem(reward.id)}
                      size="card"
                      strong
                      testID={ids.rewardRedeem(reward.id)}
                    />
                  </>
                )}
              </View>
            </View>
          ))}
        </Card>
      )}
    </View>
  );
}

export default RewardsBlock;
