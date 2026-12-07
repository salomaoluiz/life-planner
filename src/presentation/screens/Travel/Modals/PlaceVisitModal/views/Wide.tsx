import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  DateField,
  IconButton,
  SegmentedControl,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { PlaceVisitVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.visit;
const STARS = [1, 2, 3, 4, 5];

// Spec 149 FR 13 ("Web · Marcar Fui"): a small dialog on the web, a bottom sheet on the phone.
function Wide({ vm }: AdaptiveViewProps<PlaceVisitVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t("travel.visit.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={ids.save}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("travel.visit.cancel")}
          onPress={vm.onClose}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="dialog"
      testID={ids.sheet}
      title={t("travel.visit.title", { name: vm.name })}
      visible
    >
      <View style={styles.body}>
        <DateField
          label={t("travel.visit.date")}
          onChange={vm.onDateChange}
          testID={ids.date}
          value={vm.date}
        />
        <View style={styles.body}>
          <Text.Caption tone="secondary" value={t("travel.visit.rating")} />
          <View style={styles.stars}>
            {STARS.map((value) => (
              <IconButton
                accessibilityLabel={t("travel.visit.stars", { count: value })}
                key={value}
                name={
                  vm.rating !== undefined && value <= vm.rating
                    ? "star"
                    : "star-outline"
                }
                onPress={() => vm.onRatingPress(value)}
                testID={ids.star(value)}
              />
            ))}
          </View>
        </View>
        <View style={styles.body}>
          <Text.Caption tone="secondary" value={t("travel.visit.recommend")} />
          <SegmentedControl
            accessibilityLabel={t("travel.visit.recommend")}
            onChange={vm.onRecommendChange}
            options={[
              { label: t("travel.visit.yes"), value: "yes" },
              { label: t("travel.visit.no"), value: "no" },
              { label: t("travel.visit.none"), value: "none" },
            ]}
            testID={ids.recommend}
            value={vm.recommend}
          />
        </View>
        {vm.failed ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t("travel.visit.error")}
          />
        ) : null}
      </View>
    </BottomSheet>
  );
}

export default Wide;
