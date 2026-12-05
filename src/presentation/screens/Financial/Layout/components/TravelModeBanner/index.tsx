import { View } from "react-native";

import { Badge, Button, Card, Icon, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";

import useStyles from "./styles";
import travelModeBannerTestIds from "./testIds";
import useTravelModeBannerViewModel from "./useTravelModeBannerViewModel";

// Spec 145 FR 7: while the travel mode is on, Finances says new entries come with the trip. It cannot be dismissed, only
// turned off (for every active trip).
function TravelModeBanner() {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = useTravelModeBannerViewModel();
  const languageTag = useTranslationLocale().getLocale().languageTag;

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
            {vm.today ? (
              <Badge
                label={t(
                  vm.today.over
                    ? "financial.travelBanner.todayOver"
                    : "financial.travelBanner.today",
                  { amount: formatAmount(vm.today.amount, languageTag, "BRL") },
                )}
                testID={travelModeBannerTestIds.today}
                tone={
                  { accent: "accent", error: "expense", warning: "warning" }[
                    vm.today.tone
                  ] as "accent" | "expense" | "warning"
                }
              />
            ) : null}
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
