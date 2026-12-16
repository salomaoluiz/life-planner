import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Chip,
  ColorSwatchGroup,
  ConfirmDialog,
  DateField,
  ErrorState,
  FormColumns,
  IconButton,
  IconTile,
  ListItem,
  SegmentedControl,
  SelectField,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { CATEGORY_COLORS } from "@presentation/constants/categoryColors";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import {
  DESTINATION_CURRENCIES,
  searchCountries,
} from "@screens/Travel/models/countries";
import { toPickerDate } from "@screens/Travel/models/tripDates";
import { isNewGuest } from "@screens/Travel/models/tripForm";
import travelTestIds from "@screens/Travel/testIds";

import TripIconPicker from "../components/TripIconPicker";
import { DestinationDraft, TripFormVM } from "../hooks";

const ids = travelTestIds.form;

function Wide({ vm }: AdaptiveViewProps<TripFormVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
    cityLine: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.xs,
    },
    column: { gap: spacing.md },
    cover: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
    dateField: { flex: 1 },
    dates: { flexDirection: "row", gap: spacing.sm },
    draft: { gap: spacing.sm },
    row: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.xs,
    },
    rowText: { flex: 1, gap: 2 },
    suggestions: { gap: 0 },
  });
  const countries = searchCountries("", vm.languageTag).map((item) => ({
    label: item.name,
    value: item.code,
  }));
  const currencyOptions = [
    { label: t("travel.form.currencyNone"), value: "" },
    ...DESTINATION_CURRENCIES.map((code) => ({ label: code, value: code })),
  ];
  const showErrors = vm.triedSave;
  const canAddGuest = isNewGuest(vm.guestText, vm.guests);

  function renderOwner() {
    if (!vm.showOwner) {
      return null;
    }

    return (
      <View style={{ gap: spacing.xs }}>
        <Text.Caption
          tone="secondary"
          value={t(
            vm.isEditing ? "travel.form.moveToFamily" : "travel.form.owner",
          )}
        />
        <SegmentedControl
          accessibilityLabel={t("travel.form.owner")}
          onChange={vm.onOwnerChange}
          options={vm.ownerOptions.map((owner) => ({
            label: owner.isUser ? t("travel.form.personal") : owner.name,
            value: owner.id,
          }))}
          testID={ids.owner}
          value={vm.ownerId}
        />
        {vm.isEditing ? (
          <Text.Caption tone="secondary" value={t("travel.form.moveHelp")} />
        ) : null}
        {vm.budgetLinesRemoved > 0 ? (
          <Text.Caption
            tone="secondary"
            value={t(
              pluralKey(
                "travel.move.budgetLinesRemoved",
                vm.budgetLinesRemoved,
              ),
              { count: vm.budgetLinesRemoved },
            )}
          />
        ) : null}
        {vm.savingsSourcesRemoved > 0 ? (
          <Text.Caption
            tone="secondary"
            value={t(
              pluralKey(
                "travel.move.savingsSourcesRemoved",
                vm.savingsSourcesRemoved,
              ),
              { count: vm.savingsSourcesRemoved },
            )}
          />
        ) : null}
        {vm.savingsTransferUnlinked ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.move.savingsTransferUnlinked")}
          />
        ) : null}
        {vm.movingWithLinks ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.move.personalVisible")}
          />
        ) : null}
      </View>
    );
  }

  function renderCover() {
    return (
      <View style={{ gap: spacing.xs }}>
        <Text.Caption tone="secondary" value={t("travel.form.cover")} />
        <View style={styles.cover}>
          <IconTile
            color={vm.coverColor}
            name={vm.icon}
            size="lg"
            testID={ids.preview}
          />
          <Button.Secondary
            label={t("travel.form.changeIcon")}
            onPress={vm.onIconOpen}
            testID={ids.changeIcon}
          />
        </View>
        <ColorSwatchGroup
          label={t("travel.form.color")}
          onChange={vm.onColorChange}
          options={CATEGORY_COLORS.map((item) => ({
            label: t(item.labelKey),
            value: item.value,
          }))}
          testID={ids.swatches}
          value={vm.coverColor}
        />
      </View>
    );
  }

  const left = (
    <View style={styles.column}>
      <TextField
        error={showErrors && vm.errors.name ? t("travel.form.name") : undefined}
        label={t("travel.form.name")}
        maxLength={80}
        onChangeText={vm.onNameChange}
        testID={ids.name}
        value={vm.name}
      />
      {renderOwner()}
      <View style={styles.dates}>
        <View style={styles.dateField}>
          <DateField
            error={
              showErrors && vm.errors.start ? t("travel.form.start") : undefined
            }
            label={t("travel.form.start")}
            onChange={vm.onStartChange}
            testID={ids.startDate}
            value={vm.startDate ? toPickerDate(vm.startDate) : undefined}
          />
        </View>
        <View style={styles.dateField}>
          <DateField
            error={
              showErrors && vm.errors.end
                ? t("travel.errors.TRIP_DATES_INVALID")
                : undefined
            }
            label={t("travel.form.end")}
            minDate={vm.startDate ? toPickerDate(vm.startDate) : undefined}
            onChange={vm.onEndChange}
            testID={ids.endDate}
            value={vm.endDate ? toPickerDate(vm.endDate) : undefined}
          />
        </View>
      </View>
      {renderCover()}
    </View>
  );

  // Spec 158 section 8: "Weather city: Lisboa, Lisboa, Portugal · Change"; ambiguous in amber, not found in red.
  function renderCityLine(destination: DestinationDraft, index: number) {
    if (!destination.id) {
      return (
        <Text.Caption
          tone="secondary"
          value={t("travel.weather.form.onSave")}
        />
      );
    }

    function change(label: string) {
      return (
        <Button.Ghost
          inline
          label={label}
          onPress={() => vm.onChangeCity(destination.id as string)}
          testID={ids.cityChange(index)}
        />
      );
    }

    switch (destination.geoStatus) {
      case "AMBIGUOUS":
        return (
          <View style={styles.cityLine}>
            <Text.Caption
              tone="warning"
              value={t("travel.weather.form.ambiguous", {
                label: destination.geoLabel ?? "",
              })}
            />
            {change(t("travel.weather.form.change"))}
          </View>
        );
      case "MANUAL":
      case "RESOLVED":
        return (
          <View style={styles.cityLine}>
            <Text.Caption
              tone="secondary"
              value={t("travel.weather.form.city", {
                label: destination.geoLabel ?? "",
              })}
            />
            {change(t("travel.weather.form.change"))}
          </View>
        );
      case "NOT_FOUND":
        return (
          <View style={styles.cityLine}>
            <Text.Caption
              tone="expense"
              value={t("travel.weather.form.notFound")}
            />
            {change(t("travel.weather.form.search"))}
          </View>
        );
      default:
        return (
          <View style={styles.cityLine}>
            <Text.Caption
              tone="warning"
              value={t("travel.weather.form.pending")}
            />
            {change(t("travel.weather.form.search"))}
          </View>
        );
    }
  }

  const right = (
    <View style={styles.column}>
      <View style={{ gap: spacing.xs }}>
        <Text.Caption tone="secondary" value={t("travel.form.destinations")} />
        {vm.destinations.map((destination, index) => (
          <View
            key={`${destination.name}-${index}`}
            style={styles.row}
            testID={ids.destination(index)}
          >
            <View style={styles.rowText}>
              <Text.BodyStrong value={`${index + 1}. ${destination.name}`} />
              <Text.Caption
                tone="secondary"
                value={
                  countries.find(
                    (item) => item.value === destination.countryCode,
                  )?.label ?? destination.countryCode
                }
              />
              {renderCityLine(destination, index)}
            </View>
            <IconButton
              accessibilityLabel={t("travel.form.moveUp", {
                name: destination.name,
              })}
              disabled={index === 0}
              name="arrow-up"
              onPress={() => vm.onDestinationMove(index, -1)}
              testID={ids.destinationUp(index)}
            />
            <IconButton
              accessibilityLabel={t("travel.form.moveDown", {
                name: destination.name,
              })}
              disabled={index === vm.destinations.length - 1}
              name="arrow-down"
              onPress={() => vm.onDestinationMove(index, 1)}
              testID={ids.destinationDown(index)}
            />
            <IconButton
              accessibilityLabel={t("travel.form.removeDestination", {
                name: destination.name,
              })}
              name="close"
              onPress={() => vm.onDestinationRemove(index)}
              testID={ids.destinationRemove(index)}
            />
          </View>
        ))}
        {showErrors && vm.errors.destinations ? (
          <Text.Caption
            tone="expense"
            value={t("travel.form.destinationsRequired")}
          />
        ) : null}
        {vm.adding ? (
          <View style={styles.draft}>
            <TextField
              label={t("travel.form.destinationName")}
              maxLength={80}
              onChangeText={(value) => vm.onDraftChange({ name: value })}
              testID={ids.destinationName}
              value={vm.draft.name}
            />
            <SelectField
              closeLabel={t("common.actions.close")}
              label={t("travel.country.title")}
              onChange={(value) => vm.onDraftChange({ countryCode: value })}
              options={countries}
              placeholder={t("travel.country.placeholder")}
              searchPlaceholder={t("travel.country.placeholder")}
              sheetTitle={t("travel.country.title")}
              testID={ids.country}
              value={vm.draft.countryCode || undefined}
            />
            <Button.Secondary
              disabled={!vm.draft.name.trim() || !vm.draft.countryCode}
              label={t("travel.form.addDestinationConfirm")}
              onPress={vm.onAddDestination}
              testID={ids.addDestinationConfirm}
            />
          </View>
        ) : (
          <Button.Ghost
            icon="plus"
            label={t("travel.form.addDestination")}
            onPress={vm.onToggleAdding}
            testID={ids.addDestination}
          />
        )}
      </View>
      <SelectField
        closeLabel={t("common.actions.close")}
        helper={
          vm.currencyHint
            ? t("travel.form.currencySuggested", {
                country: vm.currencyHint.country,
              })
            : undefined
        }
        label={t("travel.form.currency")}
        onChange={vm.onCurrencyChange}
        options={currencyOptions}
        sheetTitle={t("travel.form.currency")}
        testID={ids.currency}
        value={vm.currency ?? ""}
      />
      <View style={{ gap: spacing.xs }}>
        <Text.Caption tone="secondary" value={t("travel.form.travelers")} />
        <View style={styles.chips}>
          {vm.memberChips.map((chip) => (
            <Chip
              key={chip.userId}
              label={
                chip.userId === vm.selfId ? t("travel.form.you") : chip.label
              }
              onPress={() => vm.onMemberToggle(chip.userId)}
              selected={chip.selected}
              testID={ids.memberChip(chip.userId)}
            />
          ))}
          {vm.guests.map((guest) => (
            <Chip
              key={guest}
              label={`${guest} ✕`}
              onPress={() => vm.onGuestRemove(guest)}
              selected
              testID={ids.traveler(guest)}
            />
          ))}
        </View>
        <TextField
          label={t("travel.form.guestPlaceholder")}
          onChangeText={vm.onGuestTextChange}
          onSubmitEditing={() => vm.onAddGuest()}
          testID={ids.guestInput}
          value={vm.guestText}
        />
        {vm.guestSuggestions.length > 0 || canAddGuest ? (
          <View style={styles.suggestions}>
            {vm.guestSuggestions.map((suggestion) => (
              <ListItem
                key={suggestion}
                onPress={() => vm.onAddGuest(suggestion)}
                subtitle={t("travel.form.guestSuggestion")}
                testID={ids.guestSuggestion(suggestion)}
                title={suggestion}
              />
            ))}
            {canAddGuest ? (
              <ListItem
                onPress={() => vm.onAddGuest()}
                testID={ids.addGuest}
                title={t("travel.form.addGuest", { name: vm.guestText.trim() })}
              />
            ) : null}
          </View>
        ) : null}
        {showErrors && vm.errors.travelers ? (
          <Text.Caption
            tone="expense"
            value={t("travel.form.travelersRequired")}
          />
        ) : null}
      </View>
    </View>
  );

  function renderBody() {
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("travel.detail.notFound")}
          onRetry={vm.onClose}
          retryLabel={t("common.actions.close")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.ListItem />;
    }

    return (
      <View style={{ gap: spacing.md }}>
        <FormColumns left={left} right={right} />
        {vm.failureKey ? (
          <Text.Body
            testID={ids.error}
            tone="expense"
            value={t(vm.failureKey)}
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
            fullWidth
            label={t(vm.isEditing ? "travel.form.save" : "travel.form.create")}
            loading={vm.isSaving}
            onPress={vm.onSave}
            size="lg"
            testID={ids.save}
          />
        }
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        title={t(
          vm.isEditing ? "travel.form.editTitle" : "travel.form.newTitle",
        )}
        visible
      >
        {renderBody()}
      </BottomSheet>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <Button.Primary
            fullWidth
            label={t("travel.form.shift.confirm")}
            loading={vm.isSaving}
            onPress={vm.onPlanConfirm}
            size="lg"
            testID={ids.shiftConfirm}
          />
        }
        footerSecondary={
          <Button.Secondary
            fullWidth
            label={t("travel.form.shift.back")}
            onPress={vm.onPlanCancel}
            size="lg"
          />
        }
        onClose={vm.onPlanCancel}
        presentation="inline"
        size="dialog"
        title={
          vm.plan.kind === "shrink"
            ? t("travel.form.shift.shrinkTitle", { days: vm.plan.days })
            : t("travel.form.shift.title")
        }
        visible={vm.plan.kind !== "none"}
      >
        {vm.plan.kind === "shrink" ? (
          <Text.Body
            value={t("travel.form.shift.shrinkBody", { items: vm.plan.items })}
          />
        ) : null}
        {vm.plan.kind === "shift" ? (
          <View style={{ gap: spacing.md }}>
            <Text.Body
              value={t("travel.form.shift.body", { items: vm.plan.items })}
            />
            <SegmentedControl
              accessibilityLabel={t("travel.form.shift.title")}
              onChange={vm.onShiftChoice}
              options={[
                {
                  label: t("travel.form.shift.together"),
                  value: "together",
                },
                { label: t("travel.form.shift.keep"), value: "keep" },
              ]}
              testID={ids.shift.together}
              value={vm.shiftTogether ? "together" : "keep"}
            />
            <Text.Caption
              tone="secondary"
              value={
                vm.shiftTogether
                  ? t("travel.form.shift.togetherHelp", {
                      date: vm.startDate ?? "",
                    })
                  : t("travel.form.shift.keepHelp", {
                      count: vm.plan.keepOutside,
                    })
              }
            />
          </View>
        ) : null}
      </BottomSheet>
      {vm.sharesConflict ? (
        <ConfirmDialog
          cancelLabel={t("travel.form.shift.back")}
          closeLabel={t("travel.form.shift.back")}
          confirmLabel={
            vm.settlementBlocked
              ? t("travel.settle.removeTraveler.action")
              : t("travel.split.removeTraveler.action")
          }
          message={vm.sharesConflict
            .map((item) =>
              item.settlementCount > 0
                ? t("travel.settle.removeTraveler.body", {
                    count: item.settlementCount,
                    name: item.name,
                  })
                : [
                    t("travel.split.removeTraveler.body", {
                      count: item.shareCount,
                      name: item.name,
                    }),
                    item.paidCount > 0
                      ? t("travel.split.removeTraveler.guestExpenses", {
                          count: item.paidCount,
                        })
                      : undefined,
                  ]
                    .filter(Boolean)
                    .join(" · "),
            )
            .join("\n")}
          onCancel={vm.onSharesCancel}
          onConfirm={
            vm.settlementBlocked ? vm.onSettlementsOpen : vm.onSharesConfirm
          }
          testID={ids.sharesConfirm}
          title={t("travel.split.removeTraveler.title")}
          visible
        />
      ) : null}
      {vm.iconOpen ? (
        <TripIconPicker
          onClose={vm.onIconClose}
          onSelect={vm.onIconSelect}
          selected={vm.icon}
        />
      ) : null}
    </>
  );
}

export default Wide;
