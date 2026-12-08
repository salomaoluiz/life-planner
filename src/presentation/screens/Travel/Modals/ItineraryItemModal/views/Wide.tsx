import { View } from "react-native";

import {
  AdaptiveViewProps,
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
import Skeleton from "@components/Skeleton";
import { ItineraryItemKind } from "@domain/entities/travel/TripItineraryEntities";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { ItineraryItemVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.itineraryForm;

// Spec 150 section 8 ("Web · Novo item (modal 2 colunas)", "Celular · Novo item (bottom sheet)"): kind tabs, the place
// picker or the title and the day on the left; start, end, the "Position in Day N" preview and the note on the right.
// On the phone it is one column with the note behind "+ Note".
function Wide({ vm }: AdaptiveViewProps<ItineraryItemVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const compact = useDensity().density === "compact";
  const isPlace = vm.kind === ItineraryItemKind.PLACE;

  function renderPicker() {
    return (
      <View style={styles.picker}>
        <SearchField
          clearLabel={t("travel.places.searchClear")}
          onChangeText={vm.onQueryChange}
          placeholder={t("travel.itineraryForm.placeSearch")}
          value={vm.query}
        />
        {vm.placeOptions.todo.length > 0 ? (
          <>
            <Text.Overline value={t("travel.itineraryForm.placeTodo")} />
            <View style={styles.chips}>
              {vm.placeOptions.todo.map((place, index) => (
                <Chip
                  key={place.id}
                  label={place.name}
                  onPress={() => vm.onPlaceChange(place.id)}
                  selected={vm.placeName === place.name}
                  testID={ids.placeOption(index)}
                />
              ))}
            </View>
          </>
        ) : null}
        {vm.placeOptions.already.length > 0 ? (
          <>
            <Text.Overline value={t("travel.itineraryForm.placeAlready")} />
            <View style={styles.chips}>
              {vm.placeOptions.already.map(({ days, place }, index) => (
                <Chip
                  key={place.id}
                  label={`${place.name} · ${days.map((number) => t("travel.itinerary.day", { number })).join(", ")}`}
                  onPress={() => vm.onPlaceChange(place.id)}
                  selected={vm.placeName === place.name}
                  testID={ids.placeOption(vm.placeOptions.todo.length + index)}
                />
              ))}
            </View>
          </>
        ) : null}
        {vm.placeOptions.todo.length + vm.placeOptions.already.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.itineraryForm.noPlaces")}
          />
        ) : null}
        <Button.Ghost
          inline
          label={t("travel.itineraryForm.newPlace")}
          onPress={vm.onNewPlace}
        />
      </View>
    );
  }

  function renderPreview() {
    const number = vm.dayRow?.number ?? 0;
    const { index, next, previous } = vm.preview;
    function nameOf(entry?: { name?: null | string; startTime?: string }) {
      return `${entry?.startTime ?? "—"} · ${entry?.name ?? ""}`;
    }
    const line = vm.start || "—";

    return (
      <View style={styles.picker}>
        <Text.Caption
          tone="secondary"
          value={t("travel.itineraryForm.position", { number })}
        />
        {previous ? (
          <Text.Caption tone="secondary" value={nameOf(vm.others[index - 1])} />
        ) : null}
        <Text.BodyStrong
          value={t("travel.itineraryForm.positionNew", {
            name: vm.placeName ?? vm.title,
            time: line,
          })}
        />
        {next ? (
          <Text.Caption tone="secondary" value={nameOf(vm.others[index])} />
        ) : null}
        <Text.Caption
          tone="secondary"
          value={t("travel.itineraryForm.positionHint")}
        />
      </View>
    );
  }

  function renderLeft() {
    return (
      <View style={styles.column}>
        {isPlace ? (
          <View style={styles.picker}>
            <Chip
              label={vm.placeName ?? t("travel.itineraryForm.place")}
              onPress={vm.onPickerToggle}
              selected={vm.pickerOpen || !!vm.placeName}
              testID={ids.place}
            />
            {vm.placeMissing ? (
              <Text.Caption
                tone="expense"
                value={t("travel.itineraryForm.place")}
              />
            ) : null}
            {vm.pickerOpen || !vm.placeName ? renderPicker() : null}
          </View>
        ) : (
          <>
            <TextField
              autoFocus
              error={
                vm.titleMissing ? t("travel.itineraryForm.title") : undefined
              }
              label={t("travel.itineraryForm.title")}
              maxLength={80}
              onChangeText={vm.onTitleChange}
              testID={ids.title}
              value={vm.title}
            />
            <Text.Caption
              tone="secondary"
              value={t("travel.itineraryForm.freeHelp")}
            />
          </>
        )}
        <SelectField
          closeLabel={t("common.actions.close")}
          label={t("travel.itineraryForm.day")}
          onChange={vm.onDayChange}
          options={vm.dayOptions.map((entry) => ({
            label: `${t("travel.dayPicker.day", { date: entry.heading, number: entry.number })}`,
            value: entry.date,
          }))}
          sheetTitle={t("travel.itineraryForm.day")}
          testID={ids.day}
          value={vm.day ?? ""}
        />
      </View>
    );
  }

  function renderRight() {
    return (
      <View style={styles.column}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <TextField
              error={
                vm.startError
                  ? t("travel.itineraryForm.errors.ITINERARY_TIME_INVALID")
                  : undefined
              }
              keyboardType="numbers-and-punctuation"
              label={t("travel.itineraryForm.start")}
              maxLength={5}
              onChangeText={vm.onStartChange}
              placeholder="--:--"
              testID={ids.start}
              value={vm.start}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextField
              error={
                vm.endError
                  ? t("travel.itineraryForm.errors.ITINERARY_TIME_INVALID")
                  : undefined
              }
              keyboardType="numbers-and-punctuation"
              label={t("travel.itineraryForm.end")}
              maxLength={5}
              onChangeText={vm.onEndChange}
              placeholder="--:--"
              testID={ids.end}
              value={vm.end}
            />
          </View>
        </View>
        {renderPreview()}
        {compact && !vm.showNotes ? (
          <Button.Ghost
            inline
            label={t("travel.itineraryForm.notesAdd")}
            onPress={vm.onNotesToggle}
          />
        ) : (
          <TextField
            counter={`${vm.notes.length}/500`}
            label={t("travel.itineraryForm.notes")}
            maxLength={500}
            multiline
            onChangeText={vm.onNotesChange}
            testID={ids.notes}
            value={vm.notes}
          />
        )}
      </View>
    );
  }

  function renderBody() {
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("travel.itinerary.error")}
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
        {vm.isEditing ? null : (
          <SegmentedControl
            accessibilityLabel={t("travel.itineraryForm.kind")}
            onChange={vm.onKindChange}
            options={[
              {
                label: t("travel.itineraryForm.kindPlace"),
                value: "place",
              },
              {
                label: t("travel.itineraryForm.kindNote"),
                value: "note",
              },
            ]}
            testID={ids.kind}
            value={isPlace ? "place" : "note"}
          />
        )}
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
            label={t("travel.itineraryForm.delete")}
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
            label={t("travel.itineraryForm.save")}
            loading={vm.isSaving}
            onPress={vm.onSave}
            size="lg"
            testID={ids.save}
          />
        }
        footerSecondary={
          <Button.Secondary
            fullWidth
            label={t("travel.itineraryForm.cancel")}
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
            ? "travel.itineraryForm.titleEdit"
            : "travel.itineraryForm.titleNew",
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
        message={t("travel.itineraryForm.deleteConfirm", {
          name: vm.placeName ?? vm.title,
        })}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={ids.deleteConfirm}
        title={t("travel.itineraryForm.deleteTitle")}
        visible={vm.confirmingDelete}
      />
    </>
  );
}

export default Wide;
