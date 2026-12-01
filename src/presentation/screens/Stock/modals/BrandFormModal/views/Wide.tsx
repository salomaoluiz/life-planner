import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  FormColumns,
  StatusBanner,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import InlineScanner from "@screens/Stock/modals/NewStockItemModal/components/InlineScanner";

import { BrandFormVM } from "../hooks";
import useStyles from "../styles";
import brandFormTestIds from "../testIds";

// Two columns on web/tablet (identity left, code and price right); one column on mobile (spec 133 modal rule).
function Wide({ vm }: AdaptiveViewProps<BrandFormVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.ListItem />;
    }

    return (
      <FormColumns
        left={
          <View style={styles.column}>
            <TextField
              error={vm.nameError ? t(vm.nameError) : undefined}
              label={t("stock.brandForm.name")}
              onChangeText={vm.setName}
              testID={brandFormTestIds.name}
              value={vm.values.name}
            />
            <TextField
              label={t("stock.brandForm.description")}
              onChangeText={vm.setDescription}
              testID={brandFormTestIds.description}
              value={vm.values.description}
            />
            <TextField
              label={t("stock.brandForm.notes")}
              onChangeText={vm.setNotes}
              testID={brandFormTestIds.notes}
              value={vm.values.notes}
            />
          </View>
        }
        right={
          <View style={styles.column}>
            <TextField
              label={t("stock.brandForm.barcode")}
              onChangeText={vm.setBarcode}
              testID={brandFormTestIds.barcode}
              value={vm.values.barcode}
            />
            {vm.isScanning ? (
              <InlineScanner
                onClose={vm.onScanClose}
                onScanned={vm.onScanned}
              />
            ) : (
              <Button.Ghost
                icon="barcode-scan"
                inline
                label={t("stock.barcode.scanField")}
                onPress={vm.onScanOpen}
              />
            )}
            <TextField
              keyboardType="decimal-pad"
              label={t("stock.brandForm.price")}
              onChangeText={vm.setPrice}
              testID={brandFormTestIds.price}
              value={vm.values.price}
            />
            {vm.inUse ? (
              <Card>
                <Text.Body
                  value={t("stock.brandForm.inUse", {
                    brand: vm.inUse.brand,
                    item: vm.inUse.item,
                  })}
                />
              </Card>
            ) : null}
            {vm.errorKey && !vm.inUse ? (
              <StatusBanner
                message={t(vm.errorKey)}
                testID={brandFormTestIds.error}
              />
            ) : null}
          </View>
        }
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t("stock.brandForm.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={brandFormTestIds.save}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      testID={brandFormTestIds.sheet}
      title={
        vm.isEdit
          ? t("stock.brandForm.editTitle")
          : t("stock.brandForm.title", { item: vm.itemName })
      }
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
