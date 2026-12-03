import { View } from "react-native";

import { Button, Card, Text, TextField } from "@components";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { formatMoney } from "@screens/Investment/models/format";

import { OwnerAllocationVM } from "../hooks";
import { formatPp } from "../models/allocationModel";
import useStyles from "../styles";
import allocationTestIds from "../testIds";

// Spec 139 section 8: the amount, the remembered settings and the button that opens the "Where to invest" modal,
// plus the classes furthest from the target.
function SimulatorCard(props: { vm: OwnerAllocationVM }) {
  const { vm } = props;
  const { styles } = useStyles();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const settings = vm.allocation.data?.settings;

  return (
    <View style={styles.aside}>
      <Card>
        <Text.Heading value={t("investment.allocation.simulator.title")} />
        <TextField
          error={
            vm.amountError
              ? t("investment.allocation.simulator.amountInvalid")
              : undefined
          }
          keyboardType="decimal-pad"
          label={t("investment.allocation.simulator.amount")}
          onChangeText={vm.onAmountChange}
          testID={allocationTestIds.amount}
          value={vm.amountText}
        />
        {settings ? (
          <Text.Caption
            tone="secondary"
            value={t("investment.allocation.simulator.summary", {
              max: settings.maxAssets,
              min: formatMoney(settings.minBlockCents, "BRL", localeTag),
            })}
          />
        ) : null}
        {vm.hasTargets ? null : (
          <Text.Caption
            tone="secondary"
            value={t("investment.allocation.noTargetsHint")}
          />
        )}
        <Button.Primary
          fullWidth
          label={t("investment.allocation.simulator.seeRecommendation")}
          onPress={vm.onSeeRecommendation}
          size="lg"
          testID={allocationTestIds.seeRecommendation}
        />
      </Card>
      {vm.furthest.length > 0 ? (
        <Card testID={allocationTestIds.furthest}>
          <Text.BodyStrong value={t("investment.allocation.furthest")} />
          {vm.furthest.map((item) => (
            <View key={item.assetClass} style={styles.row}>
              <Text.Body
                value={t(`investment.classGroup.${item.assetClass}`)}
              />
              <Text.BodyStrong
                tone={item.differenceBp < 0 ? "expense" : "secondary"}
                value={`${formatPp(item.differenceBp, localeTag)} p.p.`}
              />
            </View>
          ))}
        </Card>
      ) : null}
    </View>
  );
}

export default SimulatorCard;
