import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  Button,
  Card,
  Chip,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  IconTile,
  Screen,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import travelTestIds from "@screens/Travel/testIds";

import { PlaceCategoriesVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.placeCategories;

// Spec 149 FR 12 ("Web · Categorias de lugares"): the categories of an owner with the places that use each, then the
// suggested ones that were not used yet.
function Wide({ vm }: AdaptiveViewProps<PlaceCategoriesVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("travel.places.retry")}
          testID={ids.error}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    return (
      <>
        {vm.items.length === 0 ? (
          <EmptyState
            actionLabel={
              vm.canWrite ? t("travel.placeCategories.add") : undefined
            }
            icon="shape"
            message={t("travel.placeCategories.suggestedHint")}
            onAction={vm.canWrite ? vm.onAdd : undefined}
            testID={ids.empty}
            title={t("travel.placeCategories.empty")}
          />
        ) : (
          vm.items.map((category, index) => (
            <Card key={category.id} testID={ids.row(index)}>
              <View style={styles.section}>
                <View style={styles.row}>
                  <IconTile
                    color={category.color}
                    name={category.icon}
                    size="md"
                  />
                  <View style={styles.rowBody}>
                    <Text.BodyStrong value={category.name} />
                    <Text.Caption
                      tone="secondary"
                      value={t(
                        category.archived
                          ? "travel.placeCategories.archived"
                          : "travel.placeCategories.placeCount",
                        { count: category.placeCount },
                      )}
                    />
                  </View>
                  {category.placeCount > 0 && !category.archived ? (
                    <Badge
                      label={t("travel.placeCategories.inUse")}
                      tone="accent"
                    />
                  ) : null}
                </View>
                {vm.blocked?.id === category.id ? (
                  <Text.Caption
                    tone="expense"
                    value={t("travel.placeCategories.inUseError", {
                      count: category.placeCount,
                    })}
                  />
                ) : null}
                {vm.canWrite ? (
                  <View style={styles.actions}>
                    <Button.Secondary
                      label={t("travel.placeCategories.edit")}
                      onPress={() => vm.onEdit(category)}
                      testID={ids.rowEdit(index)}
                    />
                    <Button.Secondary
                      label={t(
                        category.archived
                          ? "travel.placeCategories.reactivate"
                          : "travel.placeCategories.archive",
                      )}
                      onPress={() => vm.onArchiveToggle(category)}
                      testID={ids.rowArchive(index)}
                    />
                    <Button.Ghost
                      label={t("travel.placeCategories.delete")}
                      onPress={() => vm.onDeleteRequest(category)}
                      testID={ids.rowDelete(index)}
                      tone="expense"
                    />
                  </View>
                ) : null}
              </View>
            </Card>
          ))
        )}
        {vm.suggestions.length > 0 ? (
          <View style={styles.section}>
            <Text.Overline value={t("travel.placeCategories.suggestedTitle")} />
            <View style={styles.chips}>
              {vm.suggestions.map((suggestion) => (
                <Chip
                  colorDot={suggestion.color}
                  key={suggestion.key}
                  label={t(
                    `travel.categoryPreset.${suggestion.key}` as TranslationKeys,
                  )}
                  onPress={() => undefined}
                  testID={ids.suggestion(suggestion.key)}
                />
              ))}
            </View>
            <Text.Caption
              tone="secondary"
              value={t("travel.placeCategories.suggestedHint")}
            />
          </View>
        ) : null}
      </>
    );
  }

  return (
    <>
      <Screen scroll testID={ids.screen}>
        <View style={styles.screen}>
          <SectionHeader
            actions={
              vm.canWrite ? (
                <Button.Primary
                  label={t("travel.placeCategories.add")}
                  onPress={vm.onAdd}
                  testID={ids.add}
                />
              ) : undefined
            }
            section="placeCategories"
            subtitle={t("travel.placeCategories.subtitle")}
          />
          {vm.showOwnerSwitch ? (
            <View style={styles.chips}>
              {vm.owners.map((owner) => (
                <Chip
                  key={owner.id}
                  label={owner.name}
                  onPress={() => vm.onOwnerChange(owner.id)}
                  selected={vm.owner?.id === owner.id}
                />
              ))}
            </View>
          ) : null}
          {renderBody()}
        </View>
      </Screen>
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.placeCategories.delete")}
        loading={vm.isRemoving}
        message={t("travel.placeCategories.deleteConfirm", {
          name: vm.pendingDelete?.name ?? "",
        })}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        title={t("travel.placeCategories.delete")}
        visible={!!vm.pendingDelete}
      />
    </>
  );
}

export default Wide;
