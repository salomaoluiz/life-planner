import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Checkbox,
  ErrorState,
  SearchField,
  Text,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import { BookingCandidate } from "@domain/entities/travel/TripBookingEntities";
import { useTranslation } from "@presentation/i18n";
import { formatDay, localToday } from "@screens/Travel/models/tripDates";
import travelTestIds from "@screens/Travel/testIds";

import { BookingLinkVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.bookingLink;

// Spec 151 FR 16 ("Link existing"): a bottom sheet with the search, the trip groups without booking ("In the trip")
// and the other transactions, multi-select and "Link N".
function Wide({ vm }: AdaptiveViewProps<BookingLinkVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const today = localToday();

  function renderRow(item: BookingCandidate, index: number) {
    const key = `${item.groupType}:${item.groupId}`;

    return (
      <View key={key} style={styles.row}>
        <Checkbox
          checked={vm.selected.includes(key)}
          label={item.description}
          onChange={() => vm.onToggle(item)}
          testID={ids.item(index)}
        />
        <View style={styles.rowText}>
          <Text.BodyStrong value={item.description} />
          <Text.Caption
            tone="secondary"
            value={[
              formatDay(item.date, vm.languageTag, today),
              item.sourceName,
            ]
              .filter(Boolean)
              .join(" · ")}
          />
        </View>
        <Text.Body
          value={formatAmount(
            item.value,
            vm.languageTag,
            toCurrencyCode(item.currency),
          )}
        />
      </View>
    );
  }

  function renderBody() {
    if (vm.loadFailed) {
      return (
        <ErrorState
          message={t("travel.bookingLink.error")}
          onRetry={vm.onRetry}
          retryLabel={t("travel.bookings.retry")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    return (
      <View style={styles.column}>
        <SearchField
          clearLabel={t("travel.places.searchClear")}
          onChangeText={vm.onQuery}
          placeholder={t("travel.bookingLink.search")}
          testID={ids.search}
          value={vm.q}
        />
        {vm.inTrip.length > 0 ? (
          <>
            <Text.Overline value={t("travel.bookingLink.inTrip")} />
            {vm.inTrip.map((item, index) => renderRow(item, index))}
          </>
        ) : null}
        {vm.others.length > 0 ? (
          <>
            <Text.Overline value={t("travel.bookingLink.candidates")} />
            {vm.others.map((item, index) =>
              renderRow(item, vm.inTrip.length + index),
            )}
          </>
        ) : null}
        {vm.inTrip.length + vm.others.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.bookingLink.empty")}
          />
        ) : null}
        <Text.Caption tone="secondary" value={t("travel.bookingLink.hint")} />
        {vm.failureKey ? (
          <Text.Caption tone="expense" value={t(vm.failureKey)} />
        ) : null}
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.selected.length === 0}
          fullWidth
          label={t("travel.bookingLink.confirm", { count: vm.selected.length })}
          loading={vm.isLinking}
          onPress={vm.onConfirm}
          size="lg"
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("common.actions.cancel")}
          onPress={vm.onBack}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={vm.onBack}
      presentation="inline"
      size="form"
      testID={ids.sheet}
      title={t("travel.bookingLink.title")}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
