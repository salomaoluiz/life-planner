import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Chip,
  ConfirmDialog,
  ErrorState,
  FormColumns,
  SearchField,
  SegmentedControl,
  SelectField,
  Text,
  TextField,
  useDensity,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { PlacePriority } from "@domain/entities/travel/TripPlaceEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { NO_DESTINATION } from "@screens/Travel/models/placeModel";
import travelTestIds from "@screens/Travel/testIds";

import { PlaceFormVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.placeForm;
const pickerIds = travelTestIds.categoryPicker;
const PRIORITIES = [
  PlacePriority.MUST,
  PlacePriority.WANT,
  PlacePriority.MAYBE,
] as const;

// Spec 149 section 8 ("Web · Novo lugar", "Celular · Novo lugar"): two columns on the web and tablet (link, name,
// category, destination, address on the left; priority, cost, hours and note on the right), one column on the phone with
// the address and the note behind "+ Address and note".
function Wide({ vm }: AdaptiveViewProps<PlaceFormVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";

  function renderPicker() {
    const typed = vm.categoryQuery.trim();

    return (
      <View style={styles.picker}>
        <SearchField
          clearLabel={t("travel.places.searchClear")}
          onChangeText={vm.onCategoryQueryChange}
          placeholder={t("travel.categoryPicker.search")}
          testID={pickerIds.search}
          value={vm.categoryQuery}
        />
        <Chip
          label={t("travel.categoryPicker.none")}
          onPress={() => vm.onPickCategory({ kind: "none" })}
          selected={vm.choice.kind === "none"}
        />
        {vm.categories.length > 0 ? (
          <>
            <Text.Overline value={t("travel.categoryPicker.yours")} />
            <View style={styles.chips}>
              {vm.categories.map((category, index) => (
                <Chip
                  colorDot={category.color}
                  key={category.id}
                  label={category.name}
                  onPress={() =>
                    vm.onPickCategory({ id: category.id, kind: "existing" })
                  }
                  selected={
                    vm.choice.kind === "existing" &&
                    vm.choice.id === category.id
                  }
                  testID={pickerIds.item(index)}
                />
              ))}
            </View>
          </>
        ) : null}
        {vm.suggestions.length > 0 ? (
          <>
            <Text.Overline value={t("travel.categoryPicker.suggested")} />
            <View style={styles.chips}>
              {vm.suggestions.map((suggestion) => (
                <Chip
                  colorDot={suggestion.color}
                  key={suggestion.key}
                  label={t(
                    `travel.categoryPreset.${suggestion.key}` as TranslationKeys,
                  )}
                  onPress={() =>
                    vm.onPickCategory({
                      key: suggestion.key,
                      kind: "suggestion",
                    })
                  }
                  selected={
                    vm.choice.kind === "suggestion" &&
                    vm.choice.key === suggestion.key
                  }
                  testID={pickerIds.suggestion(suggestion.key)}
                />
              ))}
            </View>
          </>
        ) : null}
        {typed ? (
          <Chip
            disabled={vm.isCreatingCategory}
            label={t("travel.categoryPicker.create", { name: typed })}
            onPress={vm.onCreateCategory}
            testID={pickerIds.new}
            variant="add"
          />
        ) : null}
      </View>
    );
  }

  function categoryLabel(): string {
    if (vm.selectedCategory) {
      return vm.selectedCategory.name;
    }

    return vm.selectedSuggestion
      ? t(
          `travel.categoryPreset.${vm.selectedSuggestion.key}` as TranslationKeys,
        )
      : t("travel.placeForm.noCategory");
  }

  function renderExtra() {
    return (
      <>
        <TextField
          label={t("travel.placeForm.address")}
          maxLength={200}
          onChangeText={vm.onAddressChange}
          testID={ids.address}
          value={vm.address}
        />
        <TextField
          counter={`${vm.notes.length}/1000`}
          label={t("travel.placeForm.notes")}
          maxLength={1000}
          multiline
          onChangeText={vm.onNotesChange}
          testID={ids.notes}
          value={vm.notes}
        />
      </>
    );
  }

  function renderLeft() {
    return (
      <View style={styles.column}>
        <View>
          <TextField
            autoCapitalize="none"
            label={t("travel.placeForm.mapsUrl")}
            maxLength={2048}
            onChangeText={vm.onMapsUrlChange}
            testID={ids.mapsUrl}
            value={vm.mapsUrl}
          />
          {vm.linkHint ? (
            <Text.Caption
              tone="secondary"
              value={t(
                vm.linkHint === "filled"
                  ? "travel.placeForm.nameFromLink"
                  : "travel.placeForm.shortLink",
              )}
            />
          ) : null}
        </View>
        <TextField
          autoFocus={!vm.name}
          error={vm.nameError ? t("travel.placeForm.nameRequired") : undefined}
          label={t("travel.placeForm.name")}
          maxLength={80}
          onChangeText={vm.onNameChange}
          testID={ids.name}
          value={vm.name}
        />
        <View style={styles.picker}>
          <Text.Caption
            tone="secondary"
            value={t("travel.placeForm.category")}
          />
          <Chip
            colorDot={
              vm.selectedCategory?.color ?? vm.selectedSuggestion?.color
            }
            label={categoryLabel()}
            onPress={vm.onPickerToggle}
            selected={vm.pickerOpen}
            testID={ids.category}
          />
          {vm.pickerOpen ? renderPicker() : null}
        </View>
        {vm.destinations.length > 0 ? (
          <SelectField
            closeLabel={t("common.actions.close")}
            label={t("travel.placeForm.destination")}
            onChange={vm.onDestinationChange}
            options={[
              {
                label: t("travel.places.noDestination"),
                value: NO_DESTINATION,
              },
              ...vm.destinations.flatMap((item) =>
                item.id ? [{ label: item.name, value: item.id }] : [],
              ),
            ]}
            sheetTitle={t("travel.placeForm.destination")}
            testID={ids.destination}
            value={vm.destinationId ?? NO_DESTINATION}
          />
        ) : null}
        {compact && !vm.showExtra ? (
          <Button.Ghost
            inline
            label={`+ ${t("travel.placeForm.addressAndNote")}`}
            onPress={vm.onExtraToggle}
          />
        ) : null}
        {!compact || vm.showExtra ? renderExtra() : null}
      </View>
    );
  }

  function renderRight() {
    return (
      <View style={styles.column}>
        <SegmentedControl
          accessibilityLabel={t("travel.placeForm.priority")}
          onChange={vm.onPriorityChange}
          options={PRIORITIES.map((item) => ({
            label: t(`travel.places.priority.${item}`),
            value: item,
          }))}
          testID="travel.placeForm.priority"
          value={vm.priority}
        />
        <View style={styles.picker}>
          {vm.currencyOptions.length > 0 ? (
            <SegmentedControl
              accessibilityLabel={t("travel.placeForm.costCurrency")}
              onChange={vm.onCurrencyChange}
              options={vm.currencyOptions.map((code) => ({
                label: code,
                value: code,
              }))}
              testID={ids.costCurrency}
              value={vm.currency}
            />
          ) : null}
          <AmountInput
            currency={vm.currency}
            label={t("travel.placeForm.cost")}
            onChange={vm.onCostChange}
            testID={ids.costAmount}
            value={vm.cost}
          />
          {vm.approxBrl !== undefined ? (
            <Text.Caption
              tone="secondary"
              value={t("travel.placeForm.costApprox", {
                amount: formatAmount(vm.approxBrl, vm.languageTag, "BRL"),
              })}
            />
          ) : null}
        </View>
        <TextField
          label={t("travel.placeForm.hours")}
          maxLength={120}
          onChangeText={vm.onHoursChange}
          testID={ids.hours}
          value={vm.hours}
        />
      </View>
    );
  }

  function renderBody() {
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("travel.places.error")}
          onRetry={vm.onClose}
          retryLabel={t("common.actions.close")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    return (
      <View style={styles.column}>
        <FormColumns left={renderLeft()} right={renderRight()} />
        {vm.failureKey ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.failureKey)}
          />
        ) : null}
        {vm.isEditing ? (
          <Button.Ghost
            inline
            label={t("travel.placeForm.delete")}
            onPress={vm.onDeleteRequest}
            testID={ids.delete}
            tone="expense"
          />
        ) : null}
      </View>
    );
  }

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <Button.Primary
            disabled={vm.isLoading}
            fullWidth
            label={t("travel.placeForm.save")}
            loading={vm.isSaving}
            onPress={vm.onSave}
            size="lg"
            testID={ids.save}
          />
        }
        footerSecondary={
          <Button.Secondary
            fullWidth
            label={t("travel.placeForm.cancel")}
            onPress={vm.onClose}
            size="lg"
            testID={ids.cancel}
          />
        }
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        subtitle={vm.tripName}
        testID={ids.sheet}
        title={t(
          vm.isEditing
            ? "travel.placeForm.titleEdit"
            : "travel.placeForm.titleNew",
        )}
        visible
      >
        {renderBody()}
      </BottomSheet>
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.places.delete.action")}
        loading={vm.isRemoving}
        message={t("travel.places.delete.confirm", { name: vm.name })}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={ids.deleteConfirm}
        title={t("travel.places.delete.title")}
        visible={vm.confirmingDelete}
      />
    </>
  );
}

export default Wide;
