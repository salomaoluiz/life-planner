import { View } from "react-native";

import { Button, ErrorState, Text, Toast } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useTranslation } from "@presentation/i18n";
import BookingCard from "@screens/Travel/Bookings/components/BookingCard";
import { useBookingsSummaryViewModel } from "@screens/Travel/Detail/hooks";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";

const ids = travelTestIds.detail.bookings;

interface Props {
  canWrite: boolean;
  trip: Trip;
}

// Spec 151 FR 20 ("Web · Detalhe em andamento: seção Reservas"): "N bookings · M to book · Left to pay R$ X", "+ Booking",
// "See all ›" and up to 3 cards; empty: "No bookings yet · + Booking". Read only has no add.
function BookingsSection({ canWrite, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = useBookingsSummaryViewModel(trip, canWrite);
  const totals = vm.totals;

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
    if (vm.isLoading || !totals) {
      return <Skeleton.Card />;
    }
    if (totals.count === 0) {
      return (
        <View style={styles.actions}>
          <Text.Caption
            tone="secondary"
            value={t("travel.bookings.emptySection")}
          />
        </View>
      );
    }

    return (
      <View style={styles.section}>
        <Text.Caption
          tone="secondary"
          value={t("travel.bookings.summary", {
            amount: `${totals.approx ? "≈ " : ""}${formatAmount(totals.leftToPayBrl, vm.languageTag, "BRL")}`,
            count: totals.count,
            toBook: totals.toBook,
          })}
        />
        {vm.preview.map((booking, index) => (
          <BookingCard
            booking={booking}
            copyTestID={`${ids.section}.copy.${index}`}
            key={booking.id}
            languageTag={vm.languageTag}
            onCopy={() => void vm.onCopy(booking)}
            onPress={() => vm.onOpen(booking)}
            testID={`${ids.section}.card.${index}`}
          />
        ))}
      </View>
    );
  }

  return (
    <View style={styles.section} testID={ids.section}>
      <View style={styles.header}>
        <Text.BodyStrong value={t("travel.bookings.title")} />
        <View style={styles.actions}>
          {vm.canWrite ? (
            <Button.Secondary
              label={`+ ${t("travel.bookings.add")}`}
              onPress={vm.onAdd}
              testID={ids.add}
            />
          ) : null}
          <Button.Ghost
            inline
            label={`${t("travel.bookings.seeAll")} ›`}
            onPress={vm.onSeeAll}
            testID={ids.seeAll}
          />
        </View>
      </View>
      {renderBody()}
      <Toast
        message={t("travel.booking.copied")}
        onHide={vm.onCopied}
        visible={vm.copied}
      />
    </View>
  );
}

export default BookingsSection;
