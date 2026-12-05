import { View } from "react-native";

import {
  Badge,
  Button,
  Card,
  ChipGroup,
  Icon,
  IconButton,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import TripLockedChip from "@screens/Financial/Transactions/components/TripLockedChip";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";

import useStyles from "./styles";

interface Props {
  field: {
    canPick: boolean;
    isCleared: boolean;
    isLocked: boolean;
    modeTrips: { id: string; name: string }[];
    name: string;
    onClear: () => void;
    onPick: (id: string) => void;
    onRestore: () => void;
    restoreName: string;
    showBadge: boolean;
    visible: boolean;
  };
}

// Spec 145 FR 6: the "Trip" field of the create forms. Locked when the form was opened from a trip (spec 144), filled
// by the travel mode otherwise, clearable ("No trip" + "Use <trip>") and a picker WHEN two trips are active (FR 5).
function TripField({ field }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();

  if (!field.visible) {
    return null;
  }

  if (field.isLocked) {
    return <TripLockedChip name={field.name} />;
  }

  if (field.isCleared) {
    return (
      <View style={styles.root} testID={transactionsTestIds.tripField}>
        <Card padding={"sm"} variant={"dashed"}>
          <View style={styles.rowCleared}>
            <Text.Body value={t("financial.tripField.none")} />
            <Button.Ghost
              label={t("financial.tripField.use", { name: field.restoreName })}
              onPress={field.onRestore}
              testID={transactionsTestIds.tripRestore}
            />
          </View>
        </Card>
        <Text.Caption
          tone={"secondary"}
          value={t("financial.tripField.noneHint")}
        />
      </View>
    );
  }

  return (
    <View style={styles.root} testID={transactionsTestIds.tripField}>
      <Text.Caption tone={"secondary"} value={t("financial.tripField.label")} />
      <Card accent padding={"sm"}>
        <View style={styles.row}>
          <Icon name={"airplane"} size={18} />
          <View style={styles.title}>
            <Text.BodyStrong value={field.name} />
          </View>
          {field.showBadge ? (
            <Badge label={t("financial.tripField.badge")} tone={"accent"} />
          ) : null}
          <IconButton
            accessibilityLabel={t("financial.tripField.clear")}
            name={"close"}
            onPress={field.onClear}
            testID={transactionsTestIds.tripClear}
          />
        </View>
      </Card>
      {field.canPick ? (
        <ChipGroup
          mode={"single"}
          onChange={field.onPick}
          options={field.modeTrips.map((trip) => ({
            label: trip.name,
            value: trip.id,
          }))}
          value={field.modeTrips.find((trip) => trip.name === field.name)?.id}
        />
      ) : null}
      <Text.Caption tone={"secondary"} value={t("financial.tripField.hint")} />
    </View>
  );
}

export default TripField;
