import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  Card,
  Checkbox,
  ChipGroup,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  IconButton,
  Screen,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { PackingQuantityMode } from "@domain/entities/travel/TripPackingEntities";
import { useTranslation } from "@presentation/i18n";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import travelTestIds from "@screens/Travel/testIds";

import { PackingTemplatesVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.packingTemplates;
const editor = travelTestIds.packingTemplate;

// Spec 156 FR 25 ("Web · Modelos de mala"): the templates and the app preset on the left (a list on the phone), the
// editor on the right (below the list on the phone).
function Wide({ vm }: AdaptiveViewProps<PackingTemplatesVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  function renderList() {
    if (vm.queryFailed) {
      return (
        <ErrorState
          message={t("travel.packingTemplates.error")}
          onRetry={vm.onRetry}
          retryLabel={t("travel.packingTemplates.retry")}
          testID={ids.error}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    const templates = vm.result?.items ?? [];

    return (
      <View style={styles.list}>
        {templates.length === 0 ? (
          <EmptyState
            icon="bag-suitcase"
            message={t("travel.packingTemplates.empty")}
            testID={ids.empty}
            title={t("travel.packingTemplates.title")}
          />
        ) : (
          templates.map((template, index) => (
            <Button.Secondary
              key={template.id}
              label={`${template.name} · ${t("travel.packingTemplates.summary", { categories: template.categoryCount, items: template.itemCount })}`}
              onPress={() => vm.onSelect(template.id)}
              testID={ids.row(index)}
            />
          ))
        )}
        <Text.Caption
          tone="secondary"
          value={`${t("travel.packingTemplates.appReadOnly")}: ${(vm.result?.presets ?? []).map((preset) => preset.name).join(", ")}`}
        />
      </View>
    );
  }

  function renderItem(
    item: PackingTemplatesVM["items"][number],
    index: number,
  ) {
    return (
      <View key={item.key} style={styles.item} testID={editor.item(index)}>
        <View style={styles.itemHead}>
          <View style={styles.itemTitle}>
            <TextField
              label={t("travel.packingTemplate.itemName")}
              maxLength={120}
              onChangeText={(value) =>
                vm.onItemChange(item.key, { name: value })
              }
              value={item.name}
            />
          </View>
          <IconButton
            accessibilityLabel={t("travel.packingTemplate.removeItem")}
            name="close"
            onPress={() => vm.onItemRemove(item.key)}
            testID={editor.itemRemove(index)}
          />
        </View>
        <TextField
          label={t("travel.packingTemplate.itemCategory")}
          maxLength={40}
          onChangeText={(value) =>
            vm.onItemChange(item.key, { category: value })
          }
          value={item.category}
        />
        <ChipGroup
          mode="single"
          onChange={(value) =>
            vm.onItemChange(item.key, { mode: value as PackingQuantityMode })
          }
          options={[
            {
              label: t("travel.packingForm.quantityNone"),
              value: PackingQuantityMode.NONE,
            },
            {
              label: t("travel.packingForm.quantityFixed"),
              value: PackingQuantityMode.FIXED,
            },
            {
              label: t("travel.packingForm.quantityPerDay"),
              value: PackingQuantityMode.PER_DAY,
            },
          ]}
          value={item.mode}
        />
        <View style={styles.row}>
          {item.mode === PackingQuantityMode.NONE ? null : (
            <View style={styles.number}>
              <TextField
                keyboardType="number-pad"
                label={t("travel.packingForm.quantity")}
                maxLength={3}
                onChangeText={(value) =>
                  vm.onItemChange(item.key, {
                    quantity: value.replace(/[^0-9]/g, ""),
                  })
                }
                value={item.quantity}
              />
            </View>
          )}
          {item.mode === PackingQuantityMode.PER_DAY ? (
            <View style={styles.number}>
              <TextField
                keyboardType="number-pad"
                label={t("travel.packingForm.perDayUpTo")}
                maxLength={3}
                onChangeText={(value) =>
                  vm.onItemChange(item.key, {
                    max: value.replace(/[^0-9]/g, ""),
                  })
                }
                value={item.max}
              />
            </View>
          ) : null}
          <Checkbox
            checked={item.perTraveler}
            label={t("travel.packingTemplate.perTraveler")}
            onChange={() =>
              vm.onItemChange(item.key, { perTraveler: !item.perTraveler })
            }
          />
        </View>
      </View>
    );
  }

  function renderEditor() {
    if (!vm.selected) {
      return null;
    }

    return (
      <View style={styles.editor}>
        <Card>
          <TextField
            error={
              vm.nameError
                ? t("travel.packingTemplate.nameRequired")
                : undefined
            }
            label={t("travel.packingTemplate.name")}
            maxLength={60}
            onChangeText={vm.onNameChange}
            testID={editor.name}
            value={vm.name}
          />
          {vm.selectedIsNew && vm.options.length > 1 ? (
            <ChipGroup
              label={t("travel.packingTemplate.owner")}
              mode="single"
              onChange={vm.onOwnerChange}
              options={vm.options}
              value={vm.owner}
            />
          ) : null}
          {vm.items.map(renderItem)}
          {vm.itemsError ? (
            <Text.Caption
              tone="expense"
              value={t("travel.packingTemplate.emptyItems")}
            />
          ) : null}
          <Button.Ghost
            disabled={!vm.canAddItem}
            inline
            label={`+ ${t("travel.packingTemplate.addItem")}`}
            onPress={vm.onAddItem}
            testID={editor.addItem}
          />
          <Text.Caption
            tone="secondary"
            value={t("travel.packingTemplate.unchanged")}
          />
          {vm.failureKey ? (
            <Text.Caption
              testID={editor.error}
              tone="expense"
              value={t(vm.failureKey)}
            />
          ) : null}
          {vm.canWrite ? (
            <Button.Primary
              label={t("travel.packingTemplate.save")}
              loading={vm.isSaving}
              onPress={vm.onSave}
              testID={editor.save}
            />
          ) : null}
          {vm.isEditing && vm.canWrite ? (
            <Button.Ghost
              inline
              label={t("travel.packingTemplate.delete")}
              onPress={vm.onDeleteRequest}
              testID={editor.delete}
              tone="expense"
            />
          ) : null}
        </Card>
      </View>
    );
  }

  return (
    <>
      <Screen scroll testID={ids.screen}>
        <View style={styles.screen}>
          <SectionHeader
            actions={
              <Button.Primary
                label={`+ ${t("travel.packingTemplates.add")}`}
                onPress={vm.onNew}
                testID={ids.add}
              />
            }
            section="packingTemplates"
            subtitle={t("travel.packingTemplates.subtitle")}
            title={t("travel.packingTemplates.title")}
          />
          <View style={styles.split}>
            {renderList()}
            {renderEditor()}
          </View>
        </View>
      </Screen>
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.packingTemplate.delete")}
        loading={vm.isDeleting}
        message={t("travel.packingTemplate.deleteConfirm", { name: vm.name })}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={editor.deleteConfirm}
        title={t("travel.packingTemplate.delete")}
        visible={vm.confirmDelete}
      />
    </>
  );
}

export default Wide;
