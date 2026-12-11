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
import { CHECKLIST_GROUPS } from "@domain/entities/travel/TripChecklistEntities";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import travelTestIds from "@screens/Travel/testIds";

import { ChecklistTemplatesVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.checklistTemplates;
const editor = travelTestIds.checklistTemplate;

// Spec 155 FR 20 ("Web · Meus modelos"): the templates and the app presets on the left (a list on the phone), the
// editor on the right (below the list on the phone).
function Wide({ vm }: AdaptiveViewProps<ChecklistTemplatesVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  function renderList() {
    if (vm.queryFailed) {
      return (
        <ErrorState
          message={t("travel.checklistTemplates.error")}
          onRetry={vm.onRetry}
          retryLabel={t("travel.checklistTemplates.retry")}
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
            icon="format-list-checks"
            message={t("travel.checklistTemplates.empty")}
            testID={ids.empty}
            title={t("travel.checklistTemplates.title")}
          />
        ) : (
          templates.map((template, index) => (
            <Button.Secondary
              key={template.id}
              label={`${template.name} · ${t(pluralKey("travel.checklistTemplates.count", template.itemCount), { count: template.itemCount })}`}
              onPress={() => vm.onSelect(template.id)}
              testID={ids.row(index)}
            />
          ))
        )}
        <Text.Caption
          tone="secondary"
          value={`${t("travel.checklistTemplates.appReadOnly")}: ${(vm.result?.presets ?? []).map((preset) => preset.name).join(", ")}`}
        />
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
                ? t("travel.checklistTemplate.nameRequired")
                : undefined
            }
            label={t("travel.checklistTemplate.name")}
            maxLength={60}
            onChangeText={vm.onNameChange}
            testID={editor.name}
            value={vm.name}
          />
          {vm.selectedIsNew && vm.options.length > 1 ? (
            <ChipGroup
              label={t("travel.checklistTemplate.owner")}
              mode="single"
              onChange={vm.onOwnerChange}
              options={vm.options}
              value={vm.owner}
            />
          ) : null}
          {vm.items.map((item, index) => (
            <View
              key={item.key}
              style={styles.item}
              testID={editor.item(index)}
            >
              <View style={styles.itemHead}>
                <View style={styles.itemTitle}>
                  <TextField
                    label={t("travel.checklistTemplate.itemTitle")}
                    maxLength={120}
                    onChangeText={(value) =>
                      vm.onItemChange(item.key, { title: value })
                    }
                    value={item.title}
                  />
                </View>
                <IconButton
                  accessibilityLabel={t("travel.checklistTemplate.removeItem")}
                  name="close"
                  onPress={() => vm.onItemRemove(item.key)}
                  testID={editor.itemRemove(index)}
                />
              </View>
              <ChipGroup
                mode="single"
                onChange={(value) =>
                  vm.onItemChange(item.key, {
                    group: value as (typeof CHECKLIST_GROUPS)[number],
                  })
                }
                options={CHECKLIST_GROUPS.map((group) => ({
                  label: t(`travel.checklist.group.${group}` as const),
                  value: group,
                }))}
                value={item.group}
              />
              <View style={styles.row}>
                <View style={styles.days}>
                  <TextField
                    keyboardType="number-pad"
                    label={t("travel.checklistForm.deadlineDays")}
                    maxLength={3}
                    onChangeText={(value) =>
                      vm.onItemChange(item.key, {
                        days: value.replace(/[^0-9]/g, ""),
                      })
                    }
                    value={item.days}
                  />
                </View>
                <Checkbox
                  checked={item.perTraveler}
                  label={t("travel.checklistTemplate.perTraveler")}
                  onChange={() =>
                    vm.onItemChange(item.key, {
                      perTraveler: !item.perTraveler,
                    })
                  }
                />
              </View>
            </View>
          ))}
          {vm.itemsError ? (
            <Text.Caption
              tone="expense"
              value={t("travel.checklistTemplate.emptyItems")}
            />
          ) : null}
          <Button.Ghost
            disabled={!vm.canAddItem}
            inline
            label={`+ ${t("travel.checklistTemplate.addItem")}`}
            onPress={vm.onAddItem}
            testID={editor.addItem}
          />
          <Text.Caption
            tone="secondary"
            value={t("travel.checklistTemplate.unchanged")}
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
              label={t("travel.checklistTemplate.save")}
              loading={vm.isSaving}
              onPress={vm.onSave}
              testID={editor.save}
            />
          ) : null}
          {vm.isEditing && vm.canWrite ? (
            <Button.Ghost
              inline
              label={t("travel.checklistTemplate.delete")}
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
                label={`+ ${t("travel.checklistTemplates.add")}`}
                onPress={vm.onNew}
                testID={ids.add}
              />
            }
            section="checklistTemplates"
            title={t("travel.checklistTemplates.title")}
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
        confirmLabel={t("travel.checklistTemplate.delete")}
        loading={vm.isDeleting}
        message={t("travel.checklistTemplate.deleteConfirm", { name: vm.name })}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={editor.deleteConfirm}
        title={t("travel.checklistTemplate.delete")}
        visible={vm.confirmDelete}
      />
    </>
  );
}

export default Wide;
