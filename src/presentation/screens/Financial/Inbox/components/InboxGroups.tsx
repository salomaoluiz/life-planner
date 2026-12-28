import { View } from "react-native";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { Card, Divider, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import InboxOriginCard from "@screens/Financial/components/InboxOriginCard";

import { InboxCardUIModel, InboxGroupUIModel } from "../models/InboxUIModel";
import useStyles from "../styles";
import inboxScreenTestIds from "../testIds";
import InboxItemRow from "./InboxItemRow";

interface Props {
  cards: InboxCardUIModel[];
  compact?: boolean;
  groups: InboxGroupUIModel[];
  onDiscard: (item: InboxItemDTO) => void;
  onOpenUpcoming: (card: InboxCardUIModel) => void;
  onRecord: (item: InboxItemDTO) => void;
}

// Spec 165 FR 34 / spec 172 FR 8, 10: the left column of the inbox screen: one card per financing, goal and
// reinvestment (its open items and the "+N upcoming" line), then one card per date for the automation items.
function InboxGroups({
  cards,
  compact,
  groups,
  onDiscard,
  onOpenUpcoming,
  onRecord,
}: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.column}>
      {cards.map((card) => (
        <InboxOriginCard
          icon={card.rows[0]?.icon ?? card.origin?.icon ?? undefined}
          key={card.key}
          line={card.line}
          next={card.next}
          onOpenUpcoming={() => onOpenUpcoming(card)}
          originId={card.originId}
          source={card.source}
        >
          {card.rows.map((row, index) => (
            <View key={row.id}>
              {index > 0 ? <Divider inset /> : null}
              <InboxItemRow
                compact={compact}
                onDiscard={onDiscard}
                onRecord={onRecord}
                row={row}
              />
            </View>
          ))}
        </InboxOriginCard>
      ))}
      {groups.map((group) => (
        <Card
          key={group.key}
          padding="none"
          testID={inboxScreenTestIds.group(group.key)}
        >
          <View style={styles.groupHeader}>
            <Text.Overline
              value={group.titleKey ? t(group.titleKey) : (group.title ?? "")}
            />
          </View>
          <Divider />
          <View style={styles.groupRows}>
            {group.rows.map((row, index) => (
              <View key={row.id}>
                {index > 0 ? <Divider inset /> : null}
                <InboxItemRow
                  compact={compact}
                  onDiscard={onDiscard}
                  onRecord={onRecord}
                  row={row}
                />
              </View>
            ))}
          </View>
        </Card>
      ))}
    </View>
  );
}

export default InboxGroups;
