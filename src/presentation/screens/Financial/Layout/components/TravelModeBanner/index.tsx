import { View } from "react-native";

import { Button, Card, Icon, Text } from "@components";
import { useTranslation } from "@presentation/i18n";

import useStyles from "./styles";
import travelModeBannerTestIds from "./testIds";
import useTravelModeBannerViewModel from "./useTravelModeBannerViewModel";

// Spec 145 FR 7: while the travel mode is on, Finances says new entries come with the trip. It cannot be dismissed, only
// turned off (for every active trip).
function TravelModeBanner() {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = useTravelModeBannerViewModel();

  if (!vm.visible) {
    return null;
  }

  return (
    <View
      accessibilityLiveRegion={"polite"}
      role={"status"}
      style={styles.spacer}
      testID={travelModeBannerTestIds.banner}
    >
      <Card accent padding={"sm"}>
        <View style={styles.root}>
          <Icon name={"airplane"} size={20} />
          <View style={styles.message}>
            <Text.Body
              value={
                vm.count > 1
                  ? t("financial.travelBanner.many", { count: vm.count })
                  : t("financial.travelBanner.one", { name: vm.name })
              }
            />
          </View>
          <View style={styles.actions}>
            <Button.Ghost
              label={t("financial.travelBanner.openTrip")}
              onPress={vm.onOpenTrip}
              testID={travelModeBannerTestIds.openTrip}
            />
            <Button.Secondary
              disabled={vm.isTurningOff}
              label={t("financial.travelBanner.turnOff")}
              onPress={vm.onTurnOff}
              testID={travelModeBannerTestIds.turnOff}
            />
          </View>
        </View>
      </Card>
    </View>
  );
}

export default TravelModeBanner;
