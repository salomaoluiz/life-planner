import { View } from "react-native";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { Card, Divider, Text } from "@components";
import { useTranslation } from "@presentation/i18n";

import { InboxGroupUIModel } from "../models/InboxUIModel";
import useStyles from "../styles";
import inboxScreenTestIds from "../testIds";
import InboxItemRow from "./InboxItemRow";

interface Props {
  compact?: boolean;
  groups: InboxGroupUIModel[];
  onDiscard: (item: InboxItemDTO) => void;
  onRecord: (item: InboxItemDTO) => void;
}

// Spec 165 FR 34: the left column of the inbox screen: "Reinvestment" group first, then one card per date.
function InboxGroups({ compact, groups, onDiscard, onRecord }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.column}>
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
