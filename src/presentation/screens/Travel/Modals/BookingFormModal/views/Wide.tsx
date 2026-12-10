import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountInput,
  BottomSheet,
  Button,
  Chip,
  ConfirmDialog,
  DateField,
  ErrorState,
  FormColumns,
  RemovableChip,
  SegmentedControl,
  SelectField,
  SwitchRow,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { toPickerDate } from "@screens/Travel/models/tripDates";
import travelTestIds from "@screens/Travel/testIds";

import { BookingFormVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.bookingForm;
const NO_DESTINATION = "none";

// Spec 151 section 8 ("Web · Nova reserva (modal 2 colunas)", "Celular · Nova reserva (bottom sheet)"): type tabs above
// both columns; the identity, the type fields, the dates and the status on the left; total, destination, address, link,
// phone, travelers and the note on the right. On the phone: one column, the optional parts behind their rows.
function Wide({ vm }: AdaptiveViewProps<BookingFormVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const { fields } = vm;

  function label(prefix: string, key: string): string {
    return t(`travel.bookingForm.${prefix}.${key}` as TranslationKeys);
  }

  function renderLeft() {
    return (
      <View style={styles.column}>
        <TextField
          error={vm.titleMissing ? t("travel.bookingForm.required") : undefined}
          label={t("travel.bookingForm.title")}
          maxLength={80}
          onChangeText={vm.onTitleChange}
          testID={ids.title}
          value={vm.title}
        />
        <TextField
          label={label("supplier", fields.supplierKey)}
          maxLength={80}
          onChangeText={vm.onSupplierChange}
          testID={ids.supplier}
          value={vm.supplier}
        />
        <TextField
          label={t(
            vm.kind === BookingKind.INSURANCE
              ? "travel.bookingForm.policy"
              : "travel.bookingForm.code",
          )}
          maxLength={40}
          onChangeText={vm.onCodeChange}
          testID={ids.code}
          value={vm.code}
        />
        {fields.hasFlightNumber ? (
          <TextField
            label={t("travel.bookingForm.flightNumber")}
            maxLength={12}
            onChangeText={vm.onFlightNumberChange}
            testID={ids.flightNumber}
            value={vm.flightNumber}
          />
        ) : null}
        {fields.hasPlaces ? (
          <View style={styles.row}>
            <View style={styles.half}>
              <TextField
                label={t(
                  vm.kind === BookingKind.CAR_RENTAL
                    ? "travel.bookingForm.pickUpPlace"
                    : "travel.bookingForm.from",
                )}
                maxLength={80}
                onChangeText={vm.onFromChange}
                testID={ids.from}
                value={vm.from}
              />
            </View>
            <View style={styles.half}>
              <TextField
                label={t(
                  vm.kind === BookingKind.CAR_RENTAL
                    ? "travel.bookingForm.returnPlace"
                    : "travel.bookingForm.to",
                )}
                maxLength={80}
                onChangeText={vm.onToChange}
                testID={ids.to}
                value={vm.to}
              />
            </View>
          </View>
        ) : null}
        <View style={styles.row}>
          <View style={styles.half}>
            <DateField
              label={label("start", fields.startLabelKey)}
              onChange={vm.onStartDateChange}
              testID={ids.start}
              value={vm.startDate ? toPickerDate(vm.startDate) : undefined}
            />
          </View>
          {fields.hasTimes ? (
            <View style={styles.half}>
              <TextField
                keyboardType="numbers-and-punctuation"
                label={t("travel.bookingForm.time")}
                maxLength={5}
                onChangeText={vm.onStartTimeChange}
                placeholder="--:--"
                testID={ids.startTime}
                value={vm.startTime}
              />
            </View>
          ) : null}
        </View>
        {fields.hasEnd ? (
          <View style={styles.row}>
            <View style={styles.half}>
              <DateField
                error={
                  vm.datesError
                    ? t("travel.bookingForm.datesInvalid")
                    : undefined
                }
                label={label("end", fields.endLabelKey)}
                minDate={vm.startDate ? toPickerDate(vm.startDate) : undefined}
                onChange={vm.onEndDateChange}
                testID={ids.end}
                value={vm.endDate ? toPickerDate(vm.endDate) : undefined}
              />
            </View>
            {fields.hasTimes ? (
              <View style={styles.half}>
                <TextField
                  keyboardType="numbers-and-punctuation"
                  label={t("travel.bookingForm.time")}
                  maxLength={5}
                  onChangeText={vm.onEndTimeChange}
                  placeholder="--:--"
                  testID={ids.endTime}
                  value={vm.endTime}
                />
              </View>
            ) : null}
          </View>
        ) : null}
        <Text.Caption
          tone="secondary"
          value={t("travel.bookingForm.localTimes")}
        />
        <SegmentedControl
          accessibilityLabel={t("travel.bookingForm.status")}
          onChange={(value: string) =>
            vm.onStatusChange(value as BookingStatus)
          }
          options={Object.values(BookingStatus).map((status) => ({
            label: t(`travel.booking.status.${status}` as TranslationKeys),
            value: status,
          }))}
          testID="travel.bookingForm.status"
          value={vm.status}
        />
        {renderHint()}
      </View>
    );
  }

  function renderHint() {
    if (!vm.hint) {
      return null;
    }
    if (vm.hint.kind === "none") {
      return (
        <Text.Caption
          tone="secondary"
          value={t("travel.bookingForm.itinerary.none")}
        />
      );
    }
    if (vm.hint.kind === "outside") {
      return (
        <Text.Caption
          tone="secondary"
          value={t("travel.bookingForm.itinerary.outside")}
        />
      );
    }

    const events = vm.hint.events
      .map((event) =>
        t("travel.bookingForm.itinerary.event", {
          label: t(`travel.booking.event.${event.label}` as TranslationKeys),
          number: event.number,
          time: event.time
            ? t("travel.bookingForm.itinerary.at", { time: event.time })
            : "",
        }),
      )
      .join(" · ");

    return (
      <Text.Caption
        tone="secondary"
        value={t("travel.bookingForm.itinerary.events", { events })}
      />
    );
  }

  function renderRight() {
    return (
      <View style={styles.column}>
        {vm.currencyOptions.length > 0 ? (
          <SegmentedControl
            accessibilityLabel={t("travel.bookingForm.currency")}
            onChange={vm.onCurrencyChange}
            options={vm.currencyOptions.map((code) => ({
              label: code,
              value: code,
            }))}
            testID={ids.currency}
            value={vm.currency}
          />
        ) : null}
        <AmountInput
          currency={toCurrencyCode(vm.currency)}
          label={t("travel.bookingForm.amount")}
          onChange={vm.onAmountChange}
          testID={ids.amount}
          value={vm.amount}
        />
        <Text.Caption
          tone="secondary"
          value={t("travel.bookingForm.amountHint")}
        />
        <SwitchRow
          label={t("travel.bookingForm.payAtProperty")}
          onToggle={vm.onPayAtPropertyChange}
          testID={ids.payAtProperty}
          value={vm.payAtProperty}
        />
        <SelectField
          closeLabel={t("common.actions.close")}
          label={t("travel.bookingForm.destination")}
          onChange={vm.onDestinationChange}
          options={[
            {
              label: t("travel.bookingForm.noDestination"),
              value: NO_DESTINATION,
            },
            ...vm.destinations.flatMap((destination) =>
              destination.id
                ? [{ label: destination.name, value: destination.id }]
                : [],
            ),
          ]}
          sheetTitle={t("travel.bookingForm.destination")}
          testID={ids.destination}
          value={vm.destinationId}
        />
        <TextField
          label={t("travel.bookingForm.address")}
          maxLength={300}
          onChangeText={vm.onAddressChange}
          testID={ids.address}
          value={vm.address}
        />
        <TextField
          autoCapitalize="none"
          error={
            vm.urlError
              ? t("travel.booking.errors.BOOKING_URL_INVALID")
              : undefined
          }
          keyboardType="url"
          label={t("travel.bookingForm.url")}
          maxLength={2000}
          onChangeText={vm.onUrlChange}
          testID={ids.url}
          value={vm.url}
        />
        <TextField
          keyboardType="phone-pad"
          label={t(
            vm.kind === BookingKind.INSURANCE
              ? "travel.bookingForm.emergencyPhone"
              : "travel.bookingForm.phone",
          )}
          maxLength={40}
          onChangeText={vm.onPhoneChange}
          testID={ids.phone}
          value={vm.phone}
        />
        <Text.Overline value={t("travel.bookingForm.travelers")} />
        <View style={styles.chips} testID={ids.travelers}>
          <Chip
            label={t("travel.bookingForm.allTravelers")}
            onPress={vm.onAllTravelers}
            selected={vm.allTravelers}
          />
          {vm.travelers.map((traveler) => (
            <Chip
              key={traveler.id}
              label={traveler.name}
              onPress={() => vm.onToggleTraveler(traveler.id)}
              selected={
                !vm.allTravelers && vm.travelerIds.includes(traveler.id)
              }
            />
          ))}
        </View>
        <TextField
          counter={`${vm.notes.length}/1000`}
          label={t("travel.bookingForm.notes")}
          maxLength={1000}
          multiline
          onChangeText={vm.onNotesChange}
          testID={ids.notes}
          value={vm.notes}
        />
        {vm.isEditing ? null : (
          <View style={styles.column} testID={ids.attachments}>
            <Text.Overline value={t("travel.attachments.formRow")} />
            <View style={styles.chips}>
              {vm.files.map((file, index) => (
                <RemovableChip
                  key={`${file.name}-${index}`}
                  label={`${file.name} · ${file.size}`}
                  onRemove={() => vm.onRemoveFile(index)}
                  removeLabel={t("travel.attachments.remove", {
                    name: file.name,
                  })}
                />
              ))}
            </View>
            {vm.fileNotice ? (
              <Text.Caption tone="expense" value={t(vm.fileNotice)} />
            ) : null}
            <Button.Secondary
              label={`+ ${t("travel.attachments.add")}`}
              onPress={vm.onPickFiles}
            />
            <Text.Caption
              tone="secondary"
              value={t("travel.attachments.formHint")}
            />
          </View>
        )}
      </View>
    );
  }

  function renderBody() {
    if (vm.notFound) {
      return (
        <ErrorState
          message={t("travel.booking.errors.BOOKING_NOT_FOUND")}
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
          <View style={styles.chips}>
            {Object.values(BookingKind).map((kind) => (
              <Chip
                key={kind}
                label={t(`travel.booking.kind.${kind}` as TranslationKeys)}
                onPress={() => vm.onKindChange(kind)}
                selected={vm.kind === kind}
                testID={ids.kind(kind)}
              />
            ))}
          </View>
        )}
        <FormColumns left={renderLeft()} right={renderRight()} />
        {vm.failureKey ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.failureKey)}
          />
        ) : null}
        {vm.isEditing && vm.kind === BookingKind.FLIGHT ? (
          <Button.Ghost
            inline
            label={`+ ${t("travel.booking.return")}`}
            onPress={vm.onReturn}
            testID={ids.return}
          />
        ) : null}
        {vm.isEditing ? (
          <Button.Ghost
            inline
            label={t("travel.bookingForm.deleteBooking")}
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
            label={t("travel.bookingForm.save")}
            loading={vm.isSaving}
            onPress={vm.onSave}
            size="lg"
            testID={ids.save}
          />
        }
        footerSecondary={
          <Button.Secondary
            fullWidth
            label={t("travel.bookingForm.cancel")}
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
            ? "travel.bookingForm.titleEdit"
            : "travel.bookingForm.titleNew",
        )}
        visible
      >
        {renderBody()}
      </BottomSheet>
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.booking.delete")}
        loading={vm.isRemoving}
        message={t("travel.booking.deleteConfirm", { count: 0 })}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={travelTestIds.booking.deleteConfirm}
        title={t("travel.booking.deleteTitle")}
        visible={vm.confirmingDelete}
      />
    </>
  );
}

export default Wide;
