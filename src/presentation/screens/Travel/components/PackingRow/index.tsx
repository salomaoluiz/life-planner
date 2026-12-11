import { View } from "react-native";

import { Badge, Button, Checkbox, ListItem } from "@components";
import {
  PackingItem,
  PackingLookups,
} from "@domain/entities/travel/TripPackingEntities";
import { useTranslation } from "@presentation/i18n";
import { whoseOf } from "@screens/Travel/models/packingModel";

import useStyles from "./styles";

export interface PackingRowProps {
  canWrite: boolean;
  item: PackingItem;
  lookups?: PackingLookups;
  // "Bought": clears the to-buy flag from the row (hidden when read only).
  onBought?: () => void;
  onPress?: () => void;
  onToggle: () => void;
  testID?: string;
  toggleTestID?: string;
}

// Spec 156 FR 23: a tick box (44 px target), the name, "<whose> · <note>", the "×N" chip and the "To buy" chip (text,
// never color only).
function PackingRow(props: PackingRowProps) {
  const { item } = props;
  const { t } = useTranslation();
  const { styles } = useStyles();
  const packed = !!item.packedAt;
  const whose = whoseOf(item, props.lookups);
  const subtitle = [
    whose ? whose.name : t("travel.packing.person.shared"),
    item.notes,
  ]
    .filter(Boolean)
    .join(" · ");

  function renderBadges() {
    if (item.effectiveQuantity === undefined && !item.toBuy) {
      return null;
    }

    return (
      <View style={styles.badges}>
        {item.effectiveQuantity === undefined ? null : (
          <Badge
            label={t("travel.packing.quantityChip", {
              count: item.effectiveQuantity,
            })}
            tone="neutral"
          />
        )}
        {item.toBuy ? (
          <Badge label={t("travel.packing.toBuyChip")} tone="warning" />
        ) : null}
        {item.toBuy && props.canWrite && props.onBought ? (
          <Button.Ghost
            inline
            label={t("travel.packing.bought")}
            onPress={props.onBought}
          />
        ) : null}
      </View>
    );
  }

  // The tick box sits beside the row, not inside its pressable: a press on the box never reaches the row.
  return (
    <View style={styles.row}>
      <Checkbox
        checked={packed}
        disabled={!props.canWrite}
        hideLabel
        label={t(packed ? "travel.packing.unmark" : "travel.packing.mark", {
          name: item.name,
        })}
        onChange={props.onToggle}
        testID={props.toggleTestID}
      />
      <View style={styles.body}>
        <ListItem
          divider
          onPress={props.onPress}
          strikethrough={packed}
          subtitle={subtitle}
          testID={props.testID}
          title={item.name}
          trailing={renderBadges()}
        />
      </View>
    </View>
  );
}

export default PackingRow;
