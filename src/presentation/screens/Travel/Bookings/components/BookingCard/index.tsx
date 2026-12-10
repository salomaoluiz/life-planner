import { View } from "react-native";

import { Badge, Button, Card, IconTile, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import {
  BookingStatus,
  TripBooking,
} from "@domain/entities/travel/TripBookingEntities";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { bookingIcons, paymentLine } from "@screens/Travel/models/bookingModel";

import useStyles from "./styles";

interface Props {
  attachmentsTestID?: string;
  booking: TripBooking;
  copyTestID?: string;
  languageTag: string;
  onCopy?: () => void;
  onPress: () => void;
  testID?: string;
}

// Spec 152 FR 23: a paperclip chip with the number of attachments when there are any.
// Spec 151 FR 21 ("Web · Reservas da viagem"): type icon, title, meta (when and where), the code chip with "Copy" and
// the amount line (Left / Paid off / Paid more / Pay at the property / Cancelled). The status is text, never color only.
function BookingCard({
  attachmentsTestID,
  booking,
  copyTestID,
  languageTag,
  onCopy,
  onPress,
  testID,
}: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const cancelled = booking.status === BookingStatus.CANCELLED;
  const currency = toCurrencyCode(booking.total?.currency ?? "BRL");

  function money(cents: number): string {
    return `${booking.payments.approx ? "≈ " : ""}${formatAmount(cents, languageTag, currency)}`;
  }

  function lineText(): string {
    const line = paymentLine(booking);

    switch (line.kind) {
      case "cancelled":
        return t("travel.booking.status.CANCELLED");
      case "left":
        return t("travel.booking.left", { amount: money(line.amount) });
      case "none":
        return "";
      case "paid":
        return `${t("travel.booking.paid")} ${money(line.amount)}`;
      case "paidMore":
        return t("travel.booking.paidMore", { amount: money(line.amount) });
      case "paidOff":
        return t("travel.booking.paidOff");
      default:
        return t("travel.booking.payAtProperty");
    }
  }

  const meta = [
    t(`travel.booking.kind.${booking.kind}` as TranslationKeys),
    [booking.start.date, booking.start.time].filter(Boolean).join(" "),
    booking.from && booking.to ? `${booking.from} → ${booking.to}` : undefined,
    booking.address,
  ]
    .filter(Boolean)
    .join(" · ");
  const status =
    booking.status === BookingStatus.CONFIRMED
      ? undefined
      : t(`travel.booking.status.${booking.status}` as TranslationKeys);

  return (
    <Card
      accessibilityLabel={[
        booking.title,
        booking.attachmentCount
          ? t("travel.attachments.chip", { count: booking.attachmentCount })
          : undefined,
      ]
        .filter(Boolean)
        .join(", ")}
      onPress={onPress}
      testID={testID}
    >
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <IconTile
            name={bookingIcons[booking.kind]}
            size="md"
            tone={cancelled ? "neutral" : "accent"}
          />
          <View style={styles.cardTitle}>
            <Text.BodyStrong value={booking.title} />
            <Text.Caption tone="secondary" value={meta} />
          </View>
          {booking.attachmentCount ? (
            <Badge
              accessibilityLabel={t("travel.attachments.chip", {
                count: booking.attachmentCount,
              })}
              icon="paperclip"
              label={String(booking.attachmentCount)}
              testID={attachmentsTestID}
              tone="neutral"
            />
          ) : null}
          {status ? <Badge label={status} tone="neutral" /> : null}
        </View>
        {booking.confirmationCode ? (
          <View style={styles.code}>
            <Text.Caption value={booking.confirmationCode} />
            {onCopy ? (
              <Button.Ghost
                accessibilityLabel={t("travel.booking.copyLabel", {
                  code: booking.confirmationCode,
                })}
                inline
                label={t("travel.booking.copy")}
                onPress={onCopy}
                testID={copyTestID}
              />
            ) : null}
          </View>
        ) : null}
        {booking.outsideTrip ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.bookings.outsideTrip")}
          />
        ) : null}
        <Text.Caption tone="secondary" value={lineText()} />
      </View>
    </Card>
  );
}

export default BookingCard;
