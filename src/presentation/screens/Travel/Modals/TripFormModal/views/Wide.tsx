import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Card,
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
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { TripEstimateMode } from "@domain/entities/travel/TripEntities";
import { CATEGORY_COLORS } from "@presentation/constants/categoryColors";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import {
  DESTINATION_CURRENCIES,
  searchCountries,
} from "@screens/Travel/models/countries";
import { ideaMonthName } from "@screens/Travel/models/ideaModel";
import { toPickerDate } from "@screens/Travel/models/tripDates";
import { isNewGuest } from "@screens/Travel/models/tripForm";
import travelTestIds from "@screens/Travel/testIds";

import TripIconPicker from "../components/TripIconPicker";
import { DestinationDraft, TripFormVM } from "../hooks";

const ids = travelTestIds.form;

function Wide({ vm }: AdaptiveViewProps<TripFormVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";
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
    estimateHeader: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.xs,
      justifyContent: "space-between",
    },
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
  const monthOptions = [
    { label: t("travel.form.anyMonth"), value: "" },
    ...Array.from({ length: 12 }, (_, index) => ({
      label: ideaMonthName(index + 1, vm.languageTag),
      value: String(index + 1),
    })),
  ];
  const yearOptions = [
    { label: t("travel.form.noForecast"), value: "" },
    ...vm.yearChoices.map((year) => ({
      label: String(year),
      value: String(year),
    })),
  ];
  const showErrors = vm.triedSave;
  const canAddGuest = isNewGuest(vm.guestText, vm.guests);

  function estimateHintText(): string | undefined {
    const hint = vm.estimateHint;

    if (!hint) {
      return undefined;
    }

    if (hint.isPerPerson) {
      const parts = [
        t(
          pluralKey(
            "travel.idea.estimate.hintPerPersonTimes",
            hint.travelerCount,
          ),
          {
            amount: hint.amountText,
            count: hint.travelerCount,
            total: hint.totalText,
          },
        ),
      ];

      if (hint.perDayText) {
        parts.push(
          t("travel.idea.estimate.perDayLine", { amount: hint.perDayText }),
        );
      }

      return parts.join(" · ");
    }

    const parts: string[] = [];

    if (hint.perDayText && hint.days) {
      parts.push(
        t("travel.idea.estimate.hintPerDayDays", {
          amount: hint.perDayText,
          days: hint.days,
        }),
      );
    } else if (hint.perDayText) {
      parts.push(
        t("travel.idea.estimate.hintPerDay", { amount: hint.perDayText }),
      );
    }
    parts.push(
      t("travel.idea.estimate.hintPerPerson", {
        amount: hint.perPersonText,
      }),
    );

    return parts.join(" · ");
  }

  function renderModeChoice() {
    if (!vm.showModeChoice) {
      return null;
    }

    return (
      <View style={{ gap: spacing.xs }}>
        <Text.Caption tone="secondary" value={t("travel.form.modeLabel")} />
        <SegmentedControl
          accessibilityLabel={t("travel.form.modeLabel")}
          onChange={vm.onModeChange}
          options={[
            {
              label: t("travel.form.modeDates"),
              testID: ids.modeDates,
              value: "dates",
            },
            {
              label: t("travel.form.modeIdea"),
              testID: ids.modeIdea,
              value: "idea",
            },
          ]}
          testID={ids.mode}
          value={vm.mode}
        />
      </View>
    );
  }

  function renderName() {
    return (
      <TextField
        error={showErrors && vm.errors.name ? t("travel.form.name") : undefined}
        label={t("travel.form.name")}
        maxLength={80}
        onChangeText={vm.onNameChange}
        testID={ids.name}
        value={vm.name}
      />
    );
  }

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

  function renderDates() {
    return (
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
    );
  }

  function renderWhen() {
    return (
      <View style={{ gap: spacing.xs }}>
        <Text.BodyStrong value={t("travel.form.when")} />
        <View style={styles.dates}>
          <View style={styles.dateField}>
            <SelectField
              closeLabel={t("common.actions.close")}
              label={t("travel.form.month")}
              onChange={vm.onWhenMonthChange}
              options={monthOptions}
              sheetTitle={t("travel.form.month")}
              testID={ids.whenMonth}
              value={vm.whenMonth === null ? "" : String(vm.whenMonth)}
            />
          </View>
          <View style={styles.dateField}>
            <SelectField
              closeLabel={t("common.actions.close")}
              label={t("travel.form.year")}
              onChange={vm.onWhenYearChange}
              options={yearOptions}
              sheetTitle={t("travel.form.year")}
              testID={ids.whenYear}
              value={vm.whenYear === null ? "" : String(vm.whenYear)}
            />
          </View>
          <View style={styles.dateField}>
            <TextField
              error={
                showErrors && vm.errors.duration
                  ? t("travel.errors.TRIP_IDEA_DURATION_INVALID")
                  : undefined
              }
              keyboardType="number-pad"
              label={t("travel.form.durationDays")}
              maxLength={3}
              onChangeText={vm.onDurationChange}
              testID={ids.duration}
              value={vm.durationText}
            />
          </View>
        </View>
        {showErrors && vm.errors.when ? (
          <Text.Caption
            tone="expense"
            value={t("travel.errors.TRIP_IDEA_WHEN_INVALID")}
          />
        ) : null}
        <Text.Caption tone="secondary" value={t("travel.form.whenHint")} />
      </View>
    );
  }

  function renderNote() {
    return (
      <TextField
        counter={`${vm.notes.length}/1000`}
        error={
          showErrors && vm.errors.notes
            ? t("travel.errors.TRIP_NOTES_TOO_LONG")
            : undefined
        }
        label={t("travel.form.note")}
        maxLength={1000}
        minLines={2}
        multiline
        onChangeText={vm.onNotesChange}
        testID={ids.notes}
        value={vm.notes}
      />
    );
  }

  function renderEstimate() {
    const hint = estimateHintText();

    return (
      <Card padding="sm" variant="raised">
        <View style={{ gap: spacing.xs }}>
          <View style={styles.estimateHeader}>
            <Text.BodyStrong value={t("travel.idea.estimate.optionalTitle")} />
            <SegmentedControl
              accessibilityLabel={t("travel.idea.estimate.title")}
              onChange={vm.onEstimateModeChange}
              options={[
                {
                  label: t("travel.idea.estimate.total"),
                  value: TripEstimateMode.TOTAL,
                },
                {
                  label: t("travel.idea.estimate.perPerson"),
                  value: TripEstimateMode.PER_PERSON,
                },
              ]}
              testID={ids.estimateMode}
              value={vm.estimateMode}
            />
          </View>
          <AmountInput
            currency="BRL"
            error={
              showErrors && vm.errors.estimate
                ? t("travel.errors.TRIP_ESTIMATE_INVALID")
                : undefined
            }
            label={t("travel.idea.estimate.amountLabel")}
            onChange={vm.onEstimateAmountChange}
            size="compact"
            testID={ids.estimateAmount}
            value={vm.estimateCents}
          />
          {hint ? (
            <Text.Caption
              testID={`${ids.estimateAmount}-hint`}
              tone="secondary"
              value={hint}
            />
          ) : null}
        </View>
      </Card>
    );
  }

  function renderDateExtras() {
    return (
      <View style={{ gap: spacing.sm }}>
        <Button.Ghost
          icon={vm.extrasOpen ? "chevron-up" : "chevron-down"}
          inline
          label={t("travel.form.estimateNote")}
          onPress={vm.onExtrasToggle}
          testID={ids.extrasToggle}
        />
        {vm.extrasOpen ? (
          <>
            {renderEstimate()}
            {renderNote()}
          </>
        ) : null}
      </View>
    );
  }

  function renderCompactIdeaExtras() {
    return (
      <View style={{ gap: spacing.md }}>
        <Button.Ghost
          icon={vm.extrasOpen ? "chevron-up" : "chevron-down"}
          inline
          label={t("travel.form.extrasCollapsed")}
          onPress={vm.onExtrasToggle}
          testID={ids.extrasToggle}
        />
        {vm.extrasOpen ? (
          <>
            {renderOwner()}
            {renderCover()}
            {renderCurrency()}
            {renderTravelers()}
            {renderNote()}
          </>
        ) : null}
      </View>
    );
  }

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

  function renderDestinations() {
    return (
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
    );
  }

  function renderCurrency() {
    return (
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
    );
  }

  function renderTravelers() {
    return (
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
    );
  }

  function renderFailure() {
    return vm.failureKey ? (
      <Text.Body testID={ids.error} tone="expense" value={t(vm.failureKey)} />
    ) : null;
  }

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

    if (compact && vm.isIdea) {
      return (
        <View style={{ gap: spacing.md }}>
          {renderModeChoice()}
          {renderName()}
          {renderDestinations()}
          {renderWhen()}
          {renderEstimate()}
          {renderCompactIdeaExtras()}
          {renderFailure()}
        </View>
      );
    }

    const left = vm.isIdea ? (
      <View style={styles.column}>
        {renderName()}
        {renderOwner()}
        {renderWhen()}
        {renderCover()}
        {renderNote()}
      </View>
    ) : (
      <View style={styles.column}>
        {renderName()}
        {renderOwner()}
        {renderDates()}
        {renderCover()}
        {renderDateExtras()}
      </View>
    );

    const right = vm.isIdea ? (
      <View style={styles.column}>
        {renderDestinations()}
        {renderCurrency()}
        {renderTravelers()}
        {renderEstimate()}
      </View>
    ) : (
      <View style={styles.column}>
        {renderDestinations()}
        {renderCurrency()}
        {renderTravelers()}
      </View>
    );

    return (
      <View style={{ gap: spacing.md }}>
        {renderModeChoice()}
        <FormColumns left={left} right={right} />
        {renderFailure()}
      </View>
    );
  }

  const title = vm.isIdea
    ? t(vm.isEditing ? "travel.form.editIdeaTitle" : "travel.form.newIdeaTitle")
    : t(vm.isEditing ? "travel.form.editTitle" : "travel.form.newTitle");
  const saveLabel = vm.isIdea
    ? t("travel.form.saveIdea")
    : t(vm.isEditing ? "travel.form.save" : "travel.form.create");

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <Button.Primary
            fullWidth
            label={saveLabel}
            loading={vm.isSaving}
            onPress={vm.onSave}
            size="lg"
            testID={ids.save}
          />
        }
        footerSecondary={
          <Button.Secondary
            fullWidth
            label={t("travel.form.cancel")}
            onPress={vm.onClose}
            size="lg"
          />
        }
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        title={title}
        visible
        wideMaxWidth={vm.isIdea ? 960 : undefined}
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
