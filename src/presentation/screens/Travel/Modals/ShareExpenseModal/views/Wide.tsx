import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Callout,
  Card,
  Checkbox,
  SegmentedControl,
  Text,
  TextField,
  useDensity,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import useStyles from "@screens/Travel/Modals/SplitShared/styles";
import travelTestIds from "@screens/Travel/testIds";

import { ShareExpenseVM } from "../hooks";

const ids = travelTestIds.split;

// Spec 159 section 8 ("Web · Dividir gasto (modal 2 colunas)", "Celular · …bottom sheet"): the expense, Shared / Ours and
// the mode on the left; the participants with the input of the mode, their computed part and the bar on the right.
function Wide({ vm }: AdaptiveViewProps<ShareExpenseVM>) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";
  function money(cents: number): string {
    return formatAmount(cents, localeTag, "BRL");
  }

  const helpKeys = {
    AMOUNTS: t("travel.split.mode.help.amounts"),
    EQUAL: t("travel.split.mode.help.equal"),
    WEIGHTS: t("travel.split.mode.help.weights"),
  };

  function barText(): string {
    switch (vm.bar.state) {
      case "left":
        return t("travel.split.bar.left", { left: money(vm.bar.left) });
      case "over":
        return t("travel.split.bar.over", { over: money(-vm.bar.left) });
      default:
        return t("travel.split.bar.done", {
          done: money(vm.bar.done),
          total: money(vm.item?.amountBrl ?? 0),
        });
    }
  }

  function renderPeople() {
    return (
      <View style={styles.column}>
        <View style={styles.actions}>
          <Text.Heading value={t("travel.split.share.participants")} />
          <Button.Ghost
            inline
            label={t("travel.split.share.all")}
            onPress={vm.onAll}
          />
        </View>
        {vm.rows.map((row) => (
          <View key={row.id} style={styles.person}>
            <View style={styles.personName}>
              <Checkbox
                checked={row.checked}
                label={row.name}
                onChange={() => vm.onToggle(row.id)}
                testID={ids.sharePerson(row.id)}
              />
            </View>
            {row.checked && vm.mode === "WEIGHTS" ? (
              <View style={styles.input}>
                <TextField
                  keyboardType="decimal-pad"
                  label={t("travel.split.share.weight")}
                  onChangeText={(text) => vm.onWeight(row.id, text)}
                  testID={ids.sharePersonInput(row.id)}
                  value={row.weight}
                />
              </View>
            ) : null}
            {row.checked && vm.mode === "AMOUNTS" ? (
              <View style={styles.input}>
                <AmountInput
                  currency="BRL"
                  label={row.name}
                  onChange={(cents) => vm.onAmount(row.id, cents)}
                  size="compact"
                  testID={ids.sharePersonInput(row.id)}
                  value={row.amount}
                />
              </View>
            ) : null}
            <Text.Caption
              tone="secondary"
              value={row.checked ? money(row.part) : ""}
            />
          </View>
        ))}
        <Callout
          role={vm.bar.state === "ok" ? undefined : "alert"}
          testID={ids.shareBar}
          tone={vm.bar.state === "ok" ? "accent" : "warning"}
        >
          <Text.BodyStrong accessibilityLiveRegion="polite" value={barText()} />
        </Callout>
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("travel.split.share.title")}
      footer={
        <Button.Primary
          disabled={!vm.canSave}
          label={t("travel.split.share.save")}
          loading={vm.saving}
          onPress={vm.onSave}
          testID={ids.shareSave}
        />
      }
      footerSecondary={
        vm.canUndo ? (
          <Button.Secondary
            label={t("travel.split.share.back")}
            onPress={vm.onUndo}
          />
        ) : undefined
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      title={t("travel.split.share.title")}
      visible
    >
      {vm.isLoading || !vm.item ? (
        <Skeleton.Card />
      ) : (
        <View style={compact ? styles.columnsCompact : styles.columns}>
          <View style={styles.column}>
            <Card>
              <Text.BodyStrong value={vm.item.description} />
              <Text.Caption tone="secondary" value={vm.item.date} />
              <Text.Heading value={money(vm.item.amountBrl)} />
            </Card>
            <SegmentedControl
              accessibilityLabel={t("travel.split.share.title")}
              onChange={vm.onState}
              options={[
                { label: t("travel.split.share.shared"), value: "SHARED" },
                { label: t("travel.split.share.ours"), value: "OURS" },
              ]}
              testID={ids.shareState(vm.state === "OURS" ? "ours" : "shared")}
              value={vm.state}
            />
            {vm.state === "SHARED" ? (
              <>
                <SegmentedControl
                  accessibilityLabel={t("travel.split.share.title")}
                  onChange={vm.onMode}
                  options={[
                    { label: t("travel.split.mode.equal"), value: "EQUAL" },
                    { label: t("travel.split.mode.weights"), value: "WEIGHTS" },
                    { label: t("travel.split.mode.amounts"), value: "AMOUNTS" },
                  ]}
                  testID={ids.shareMode(vm.mode.toLowerCase())}
                  value={vm.mode}
                />
                <Text.Caption tone="secondary" value={helpKeys[vm.mode]} />
              </>
            ) : null}
            {vm.failed ? (
              <Callout role="alert" tone="expense">
                <Text.Body value={t("travel.split.unavailable")} />
              </Callout>
            ) : null}
          </View>
          {vm.state === "SHARED" ? renderPeople() : null}
        </View>
      )}
    </BottomSheet>
  );
}

export default Wide;
