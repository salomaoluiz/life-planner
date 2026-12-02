import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  Checkbox,
  FormColumns,
  StatusBanner,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import QuantityField from "@screens/Stock/components/QuantityField";

import { GroupItemsVM } from "../hooks";
import useStyles from "../styles";
import groupTestIds from "../testIds";

// Groups as cards, the selected one expanded (artboard "Agrupar itens"); one column on mobile, two on web/tablet.
function Wide({ vm }: AdaptiveViewProps<GroupItemsVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const { group } = vm;

  function renderGroup() {
    if (!group) {
      return null;
    }

    return (
      <Card testID={groupTestIds.card}>
        <Text.Heading
          value={t("stock.group.group", {
            n: vm.groups.findIndex((entry) => entry.key === group.key) + 1,
            name: group.suggestedName,
          })}
        />
        <TextField
          label={t("stock.group.name")}
          onChangeText={vm.onNameChange}
          testID={groupTestIds.name}
          value={vm.name}
        />
        {group.items.map((item) => (
          <Checkbox
            checked={vm.isChecked(item.id)}
            disabled={vm.manual && vm.isTarget(item.id)}
            key={item.id}
            label={[
              item.name,
              t("stock.group.willBecome", {
                quantity: vm.quantityText(item.quantity),
              }),
            ].join(" · ")}
            onChange={() => vm.onCheck(item.id)}
            testID={`${groupTestIds.checkbox}-${item.id}`}
          />
        ))}
        <View style={styles.pair}>
          <View style={styles.pairItem}>
            <QuantityField
              input={vm.min}
              label={t("stock.group.min")}
              onChange={vm.onMinChange}
              testID={groupTestIds.min}
              unit={vm.unit}
            />
          </View>
          <View style={styles.pairItem}>
            <QuantityField
              input={vm.ideal}
              label={t("stock.group.ideal")}
              onChange={vm.onIdealChange}
              testID={groupTestIds.ideal}
              unit={vm.unit}
            />
          </View>
        </View>
        {vm.sumHint ? (
          <Text.Caption value={t("stock.group.limitsHint", vm.sumHint)} />
        ) : null}
        {vm.errorKey ? (
          <StatusBanner message={t(vm.errorKey)} testID={groupTestIds.error} />
        ) : null}
        <View style={styles.actions}>
          {vm.manual ? null : (
            <Button.Secondary
              label={t("stock.group.dismiss")}
              loading={vm.isDismissing}
              onPress={vm.onDismiss}
              testID={groupTestIds.dismiss}
            />
          )}
          <Button.Primary
            disabled={vm.sources === 0}
            label={t("stock.group.merge", {
              name: vm.name || group.suggestedName,
            })}
            loading={vm.isMerging}
            onPress={vm.onMerge}
            testID={groupTestIds.merge}
          />
        </View>
      </Card>
    );
  }

  function renderOthers() {
    return vm.groups
      .filter((entry) => entry.key !== group?.key)
      .map((entry, index) => (
        <Card key={entry.key}>
          <Text.Heading
            value={t("stock.group.group", {
              n: index + 2,
              name: entry.suggestedName,
            })}
          />
          <Text.Caption
            value={entry.items.map((item) => item.name).join(" · ")}
          />
          <Button.Secondary
            label={t("stock.group.review")}
            onPress={() => vm.onSelect(entry.key)}
            testID={groupTestIds.review}
          />
        </Card>
      ));
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.ListItem />;
    }

    if (!group) {
      return (
        <StatusBanner
          message={t("stock.group.empty")}
          testID={groupTestIds.empty}
        />
      );
    }

    return (
      <FormColumns
        left={<View style={styles.column}>{renderGroup()}</View>}
        right={
          <View style={styles.column}>
            {renderOthers()}
            <Card>
              <Text.BodyStrong value={t("stock.group.onlySame")} />
              <Text.Caption value={t("stock.group.onlySameHint")} />
            </Card>
          </View>
        }
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={t(vm.manual ? "stock.group.manualHint" : "stock.group.hint", {
        name: group?.suggestedName ?? "",
      })}
      testID={groupTestIds.sheet}
      title={t(vm.manual ? "stock.group.manualTitle" : "stock.group.title")}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
