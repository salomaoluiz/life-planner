import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  Card,
  ConfirmDialog,
  ErrorState,
  FormColumns,
  IconButton,
  Text,
  Toast,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import {
  BookingKind,
  BookingStatus,
} from "@domain/entities/travel/TripBookingEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { kindFields } from "@screens/Travel/models/bookingModel";
import { formatDay, localToday } from "@screens/Travel/models/tripDates";
import travelTestIds from "@screens/Travel/testIds";

import AttachmentsBlock from "../components/AttachmentsBlock";
import { BookingVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.booking;

// Spec 151 FR 22 ("Web · Reserva com pagamentos"): code with "Copy", start and end cards, address, quick actions, note and
// cancel / delete on the left; the Paid / Scheduled / Left tiles, the linked payments, "Record payment" and "Link
// existing" on the right. The phone shows the detail first and the payments below.
function Wide({ vm }: AdaptiveViewProps<BookingVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const booking = vm.booking;
  const today = localToday();
  const currency = toCurrencyCode(booking?.total?.currency ?? "BRL");

  function money(cents: number, code = currency): string {
    return formatAmount(cents, vm.languageTag, code);
  }

  function whenCard(
    label: string,
    when: undefined | { date: string; time?: string },
    day: number | undefined,
  ) {
    if (!when) {
      return null;
    }

    return (
      <View style={styles.half}>
        <Card padding="sm">
          <Text.Overline value={label} />
          <Text.BodyStrong
            value={[formatDay(when.date, vm.languageTag, today), when.time]
              .filter(Boolean)
              .join(" · ")}
          />
          <Text.Caption
            tone="secondary"
            value={
              day
                ? t("travel.booking.itineraryDay", { number: day })
                : t("travel.bookings.outsideTrip")
            }
          />
        </Card>
      </View>
    );
  }

  function renderPhone() {
    if (!booking?.phone) {
      return null;
    }
    if (!vm.isPhone) {
      return (
        <Text.Caption
          tone="secondary"
          value={t("travel.booking.call", { phone: booking.phone })}
        />
      );
    }

    return (
      <Button.Secondary
        label={t("travel.booking.call", { phone: booking.phone })}
        onPress={vm.onCall}
        testID={ids.call}
      />
    );
  }

  function renderLeft() {
    if (!booking) {
      return null;
    }

    const fields = kindFields(booking.kind);
    const startDay = booking.itineraryDays[0];
    const endDay =
      booking.end && booking.itineraryDays.length > 1
        ? booking.itineraryDays[booking.itineraryDays.length - 1]
        : undefined;

    return (
      <View style={styles.column}>
        {booking.confirmationCode ? (
          <View style={styles.code}>
            <Text.BodyStrong value={booking.confirmationCode} />
            <Button.Secondary
              accessibilityLabel={t("travel.booking.copyLabel", {
                code: booking.confirmationCode,
              })}
              label={t("travel.booking.copy")}
              onPress={() => void vm.onCopy()}
              testID={ids.copy}
            />
          </View>
        ) : null}
        <View style={styles.cards}>
          {whenCard(
            t(
              `travel.bookingForm.start.${fields.startLabelKey}` as TranslationKeys,
            ),
            booking.start,
            booking.outsideTrip ? undefined : startDay,
          )}
          {fields.hasEnd
            ? whenCard(
                t(
                  `travel.bookingForm.end.${fields.endLabelKey}` as TranslationKeys,
                ),
                booking.end,
                endDay,
              )
            : null}
        </View>
        <AttachmentsBlock vm={vm.attachments} />
        {booking.address ? <Text.Body value={booking.address} /> : null}
        <View style={styles.actions}>
          {booking.address ? (
            <Button.Secondary
              label={t("travel.booking.openMaps")}
              onPress={vm.onOpenMaps}
              testID={ids.maps}
            />
          ) : null}
          {booking.url ? (
            <Button.Secondary
              label={t("travel.booking.openLink")}
              onPress={vm.onOpenLink}
              testID={ids.link}
            />
          ) : null}
          {renderPhone()}
        </View>
        {booking.notes ? (
          <Text.Caption tone="secondary" value={booking.notes} />
        ) : null}
        {vm.canWrite ? (
          <View style={styles.actions}>
            {booking.kind === BookingKind.FLIGHT ? (
              <Button.Ghost
                inline
                label={`+ ${t("travel.booking.return")}`}
                onPress={vm.onReturn}
                testID={ids.return}
              />
            ) : null}
            <Button.Ghost
              inline
              label={t(
                booking.status === BookingStatus.CANCELLED
                  ? "travel.booking.reactivate"
                  : "travel.booking.cancel",
              )}
              loading={vm.isWorking}
              onPress={vm.onToggleCancel}
              testID={ids.cancel}
            />
            <Button.Ghost
              inline
              label={t("travel.booking.delete")}
              onPress={vm.onDeleteRequest}
              testID={ids.delete}
              tone="expense"
            />
          </View>
        ) : null}
      </View>
    );
  }

  function renderPayments() {
    if (!booking) {
      return null;
    }

    const { payments } = booking;
    const cancelled = booking.status === BookingStatus.CANCELLED;

    return (
      <View style={styles.column}>
        <Text.Overline value={t("travel.booking.payments")} />
        <View style={styles.tiles}>
          <View style={styles.half}>
            <Card padding="sm">
              <Text.Caption tone="secondary" value={t("travel.booking.paid")} />
              <Text.BodyStrong value={money(payments.paid)} />
            </Card>
          </View>
          <View style={styles.half}>
            <Card padding="sm">
              <Text.Caption
                tone="secondary"
                value={t("travel.booking.scheduled")}
              />
              <Text.BodyStrong value={money(payments.scheduled)} />
            </Card>
          </View>
          {cancelled || payments.leftToPay === undefined ? null : (
            <View style={styles.half}>
              <Card padding="sm">
                <Text.Caption
                  tone="secondary"
                  value={t("travel.bookings.tile.left")}
                />
                <Text.BodyStrong value={money(payments.leftToPay)} />
              </Card>
            </View>
          )}
        </View>
        {vm.payments.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.booking.noPayments")}
          />
        ) : (
          vm.payments.map((payment, index) => (
            <View
              key={`${payment.groupType}:${payment.groupId}`}
              style={styles.payment}
            >
              <View style={styles.paymentText}>
                <Text.BodyStrong value={payment.description} />
                <Text.Caption
                  tone="secondary"
                  value={[
                    formatDay(payment.date, vm.languageTag, today),
                    payment.payerName && payment.readOnly
                      ? t("travel.booking.personal", {
                          name: payment.payerName,
                        })
                      : undefined,
                    payment.state === "SCHEDULED"
                      ? t("travel.booking.scheduled")
                      : undefined,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                />
              </View>
              <Text.Body
                value={`${payment.approx ? "≈ " : ""}${money(payment.valueInBooking)}`}
              />
              {vm.canWrite && payment.canUnlink ? (
                <IconButton
                  accessibilityLabel={t("travel.booking.unlink")}
                  name="close"
                  onPress={() => vm.onUnlinkRequest(payment)}
                  testID={ids.paymentUnlink(index)}
                />
              ) : null}
            </View>
          ))
        )}
        {vm.canWrite ? (
          <View style={styles.actions}>
            <Button.Primary
              label={t("travel.booking.recordPayment")}
              onPress={vm.onRecordPayment}
              testID={ids.recordPayment}
            />
            <Button.Secondary
              label={t("travel.booking.linkExisting")}
              onPress={vm.onLinkExisting}
              testID={ids.linkExisting}
            />
          </View>
        ) : null}
        <Text.Caption
          tone="secondary"
          value={t("travel.booking.paymentsHint")}
        />
      </View>
    );
  }

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("travel.bookings.retry")}
        />
      );
    }
    if (vm.isLoading || !booking) {
      return <Skeleton.Card />;
    }

    return <FormColumns left={renderLeft()} right={renderPayments()} />;
  }

  const subtitle = booking
    ? [
        t(`travel.booking.kind.${booking.kind}` as TranslationKeys),
        t(`travel.booking.status.${booking.status}` as TranslationKeys),
        vm.destinationName,
        booking.travelers.all
          ? undefined
          : t("travel.booking.travelers", {
              count: booking.travelers.ids.length,
            }),
      ]
        .filter(Boolean)
        .join(" · ")
    : undefined;

  const calendarButton = vm.canCalendar ? (
    <Button.Secondary
      fullWidth
      label={t("travel.booking.addToCalendar")}
      loading={vm.calendarBusy}
      onPress={vm.onCalendar}
      size="lg"
      testID={ids.calendar}
    />
  ) : undefined;

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          vm.canWrite && booking ? (
            <Button.Primary
              fullWidth
              label={t("travel.booking.edit")}
              onPress={vm.onEdit}
              size="lg"
              testID={ids.edit}
            />
          ) : (
            calendarButton
          )
        }
        footerSecondary={vm.canWrite && booking ? calendarButton : undefined}
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        subtitle={subtitle}
        testID={ids.sheet}
        title={booking?.title ?? ""}
        visible
      >
        {booking?.status === BookingStatus.CANCELLED ? (
          <Badge label={t("travel.booking.status.CANCELLED")} tone="neutral" />
        ) : null}
        {renderBody()}
      </BottomSheet>
      <Toast
        message={t("travel.booking.copied")}
        onHide={vm.onCopied}
        visible={vm.copied}
      />
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.booking.delete")}
        loading={vm.isRemoving}
        message={t("travel.booking.deleteConfirm", {
          count: booking?.payments.count ?? 0,
        })}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={ids.deleteConfirm}
        title={t("travel.booking.deleteTitle")}
        visible={vm.confirmingDelete}
      />
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.booking.unlink")}
        loading={vm.isUnlinking}
        message={vm.pendingUnlink?.description ?? ""}
        onCancel={vm.onUnlinkCancel}
        onConfirm={vm.onUnlinkConfirm}
        title={t("travel.booking.unlink")}
        visible={!!vm.pendingUnlink}
      />
    </>
  );
}

export default Wide;
