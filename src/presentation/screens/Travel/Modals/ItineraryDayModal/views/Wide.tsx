import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  SelectField,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { AUTO_CITY } from "@screens/Travel/models/itineraryModel";
import travelTestIds from "@screens/Travel/testIds";

import { ItineraryDayVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.itineraryDay;

// Spec 150 FR 2 ("Web · Editar dia"): "Day N · date", the city of the day and an optional title (up to 60).
function Wide({ vm }: AdaptiveViewProps<ItineraryDayVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.isLoading}
          fullWidth
          label={t("travel.itineraryDay.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={ids.save}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("travel.itineraryDay.cancel")}
          onPress={vm.onClose}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="dialog"
      testID={ids.sheet}
      title={t("travel.itineraryDay.titleOf", {
        date: vm.heading,
        number: vm.number,
      })}
      visible
    >
      {vm.isLoading ? (
        <Skeleton.Card />
      ) : (
        <View style={styles.column}>
          <SelectField
            closeLabel={t("common.actions.close")}
            label={t("travel.itineraryDay.city")}
            onChange={vm.onCityChange}
            options={[
              { label: t("travel.itineraryDay.cityAuto"), value: AUTO_CITY },
              ...vm.destinations.flatMap((item) =>
                item.id ? [{ label: item.name, value: item.id }] : [],
              ),
            ]}
            sheetTitle={t("travel.itineraryDay.city")}
            testID={ids.city}
            value={vm.cityId}
          />
          <Text.Caption
            tone="secondary"
            value={t("travel.itineraryDay.cityHelp")}
          />
          <TextField
            label={t("travel.itineraryDay.title")}
            maxLength={60}
            onChangeText={vm.onTitleChange}
            testID={ids.title}
            value={vm.title}
          />
          {vm.failed ? (
            <Text.Caption
              testID={ids.error}
              tone="expense"
              value={t("travel.itineraryDay.error")}
            />
          ) : null}
        </View>
      )}
    </BottomSheet>
  );
}

export default Wide;
