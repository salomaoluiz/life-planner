import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Checkbox,
  ChipGroup,
  ConfirmDialog,
  ErrorState,
  FormColumns,
  SegmentedControl,
  Text,
  TextField,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { PackingQuantityMode } from "@domain/entities/travel/TripPackingEntities";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { PackingItemVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.packingForm;

// Spec 156 FR 24 ("Web · Novo item da mala", "Celular · Novo item"): name, category with suggestions, note | quantity,
// whose, "one for each traveler" and "to buy"; the note hides behind "+ Note" on the phone.
function Wide({ vm }: AdaptiveViewProps<PackingItemVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function renderCategory() {
    const options = [
      ...vm.inList.map((name) => ({ label: name, value: name })),
      ...vm.suggested.map((key) => ({
        label: t(`travel.packing.category.${key}` as const),
        value: t(`travel.packing.category.${key}` as const),
      })),
    ];

    return (
      <View style={styles.pane}>
        <TextField
          error={
            vm.categoryError
              ? t("travel.packingForm.categoryRequired")
              : undefined
          }
          helper={
            vm.categoryHint
              ? t("travel.packingForm.categoryNewHint")
              : undefined
          }
          label={t("travel.packingForm.category")}
          maxLength={40}
          onChangeText={vm.onCategoryChange}
          testID={ids.category}
          value={vm.category}
        />
        <ChipGroup
          label={`${t("travel.packingForm.categoryInList")} · ${t("travel.packingForm.categorySuggested")}`}
          layout="scroll"
          mode="single"
          onChange={vm.onCategoryChange}
          options={options.map((option, index) => ({
            ...option,
            testID: ids.categorySuggestion(index),
          }))}
          value={vm.category}
        />
      </View>
    );
  }

  function renderLeft() {
    return (
      <View style={styles.pane}>
        <TextField
          autoFocus
          error={
            vm.nameError ? t("travel.packingForm.nameRequired") : undefined
          }
          label={t("travel.packingForm.name")}
          maxLength={120}
          onChangeText={vm.onNameChange}
          testID={ids.name}
          value={vm.name}
        />
        {renderCategory()}
        {vm.showNotes || !compact ? (
          <TextField
            counter={`${vm.notes.length}/${vm.maxNotes}`}
            label={t("travel.packingForm.notes")}
            maxLength={vm.maxNotes}
            multiline
            onChangeText={vm.onNotesChange}
            testID={ids.notes}
            value={vm.notes}
          />
        ) : (
          <Button.Ghost
            inline
            label={`+ ${t("travel.packingForm.addNote")}`}
            onPress={vm.onShowNotes}
          />
        )}
      </View>
    );
  }

  function renderRight() {
    return (
      <View style={styles.pane}>
        <SegmentedControl
          accessibilityLabel={t("travel.packingForm.quantity")}
          onChange={vm.onModeChange}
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
          testID={ids.quantityMode("mode")}
          value={vm.mode}
        />
        {vm.mode === PackingQuantityMode.NONE ? null : (
          <View style={styles.numbers}>
            <View style={styles.number}>
              <TextField
                error={
                  vm.quantityError
                    ? t("travel.packingForm.quantityInvalid")
                    : undefined
                }
                keyboardType="number-pad"
                label={t("travel.packingForm.quantity")}
                maxLength={3}
                onChangeText={vm.onQuantityChange}
                testID={ids.quantity}
                value={vm.quantity}
              />
            </View>
            {vm.mode === PackingQuantityMode.PER_DAY ? (
              <>
                <Text.Caption
                  tone="secondary"
                  value={t("travel.packingForm.perDayUpTo")}
                />
                <View style={styles.number}>
                  <TextField
                    keyboardType="number-pad"
                    label={t("travel.packingForm.perDayUpTo")}
                    maxLength={3}
                    onChangeText={vm.onQuantityMaxChange}
                    testID={ids.quantityMax}
                    value={vm.quantityMax}
                  />
                </View>
              </>
            ) : null}
          </View>
        )}
        {vm.effective === undefined ? null : (
          <Text.Caption
            tone="secondary"
            value={t("travel.packingForm.thisTrip", {
              count: vm.effective,
              days: vm.tripDays,
            })}
          />
        )}
        {vm.perTraveler ? null : (
          <ChipGroup
            label={t("travel.packingForm.whose")}
            mode="single"
            onChange={vm.onTravelerChange}
            options={[
              {
                label: t("travel.packingForm.shared"),
                testID: ids.traveler("shared"),
                value: "shared",
              },
              ...vm.travelers.map((traveler, index) => ({
                label:
                  traveler.kind === "GUEST"
                    ? t("travel.packingForm.guest", { name: traveler.name })
                    : traveler.name,
                testID: ids.traveler(index),
                value: traveler.id,
              })),
            ]}
            value={vm.travelerId ?? "shared"}
          />
        )}
        {vm.isEditing ? null : (
          <Checkbox
            checked={vm.perTraveler}
            label={t("travel.packingForm.perTraveler", {
              count: vm.travelers.length,
            })}
            onChange={vm.onPerTravelerChange}
            testID={ids.perTraveler}
          />
        )}
        <Checkbox
          checked={vm.toBuy}
          label={t("travel.packingForm.toBuy")}
          onChange={vm.onToBuyChange}
          testID={ids.toBuy}
        />
      </View>
    );
  }

  function renderBody() {
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("travel.packing.error")}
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
        {vm.packedLine ? (
          <Text.Caption
            tone="secondary"
            value={t(
              `travel.packing.${vm.packedLine.key}` as const,
              vm.packedLine.params,
            )}
          />
        ) : null}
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
            label={t("travel.packingForm.delete")}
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
            label={t("travel.packingForm.save")}
            loading={vm.isSaving}
            onPress={vm.onSave}
            size="lg"
            testID={ids.save}
          />
        }
        footerSecondary={
          <Button.Secondary
            fullWidth
            label={t("travel.packingForm.cancel")}
            onPress={vm.onClose}
            size="lg"
          />
        }
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        subtitle={vm.tripName}
        testID={ids.sheet}
        title={t(
          vm.isEditing
            ? "travel.packingForm.titleEdit"
            : "travel.packingForm.titleNew",
        )}
        visible
      >
        {renderBody()}
      </BottomSheet>
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.packingForm.delete")}
        loading={vm.isDeleting}
        message={t("travel.packingForm.deleteConfirm", {
          name: vm.editing?.name ?? "",
        })}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={ids.deleteConfirm}
        title={t("travel.packingForm.delete")}
        visible={vm.confirmDelete}
      />
    </>
  );
}

export default Wide;
