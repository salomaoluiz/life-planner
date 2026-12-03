import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  ChipGroup,
  EmptyState,
  ErrorState,
  ReadOnlyNotice,
  Screen,
  Text,
  Toast,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { translateChoices } from "@screens/Financial/models/ownerOptions";
import { INVESTMENT_OVERVIEW_MAX_WIDTH } from "@screens/Investment/constants";
import SectionHeader from "@screens/Investment/Layout/components/SectionHeader";
import { formatDay } from "@screens/Investment/models/format";

import AgendaStrip from "../components/AgendaStrip";
import FeaturedCard from "../components/FeaturedCard";
import QueueCard from "../components/QueueCard";
import { ReviewsVM } from "../hooks";
import useStyles from "../styles";
import reviewsTestIds from "../testIds";

function Wide({ vm }: AdaptiveViewProps<ReviewsVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const choices = translateChoices(vm.ownerChoices, t);
  const data = vm.data;

  function renderBody() {
    if (vm.needsOwner) {
      return (
        <EmptyState
          icon="account-outline"
          message={t("investment.reviews.pickOwner")}
          testID={reviewsTestIds.pickOwner}
          title={t("investment.allocation.pickOwner")}
        />
      );
    }
    if (vm.isError) {
      return (
        <ErrorState
          message={t("investment.reviews.error")}
          onRetry={vm.onRetry}
          retryLabel={t("investment.reviews.retry")}
          testID={reviewsTestIds.errorRetry}
        />
      );
    }
    if (vm.isLoading || !data) {
      return <Skeleton.Card />;
    }
    if (vm.isDisabled) {
      return (
        <EmptyState
          actionLabel={t("investment.reviews.empty.action")}
          icon="calendar-check-outline"
          message={t("investment.reviews.empty.body")}
          onAction={vm.onSettings}
          testID={reviewsTestIds.emptyTurnOn}
          title={t("investment.reviews.empty.title")}
        />
      );
    }
    if (vm.isEmpty) {
      return (
        <EmptyState
          icon="calendar-check-outline"
          message={t("investment.reviews.emptyOwner")}
          title={t("investment.reviews.empty.title")}
        />
      );
    }

    return (
      <View style={styles.blocks}>
        <Text.Caption
          tone="secondary"
          value={t("investment.reviews.subtitle", {
            count: data.counts.total,
            months: vm.months,
          })}
        />
        <View style={styles.columns}>
          <FeaturedCard vm={vm} />
          <QueueCard vm={vm} />
        </View>
        <AgendaStrip vm={vm} />
      </View>
    );
  }

  return (
    <Screen
      maxWidth={INVESTMENT_OVERVIEW_MAX_WIDTH}
      overlay={
        <>
          <Toast
            actionLabel={t("investment.reviews.undo")}
            actionTestID={reviewsTestIds.undo}
            icon="calendar-clock"
            message={t("investment.reviews.postponed", {
              date: vm.toast ? formatDay(vm.toast.date, localeTag) : "",
              name: vm.toast?.name ?? "",
            })}
            onAction={vm.onUndo}
            onHide={vm.onToastHide}
            visible={!!vm.toast}
          />
          <Toast
            icon="lock-outline"
            message={t("family.archived.readOnly")}
            onHide={vm.readOnlyScope.onToastHide}
            visible={vm.readOnlyScope.toastVisible}
          />
        </>
      }
      scroll
      testID={reviewsTestIds.screen}
    >
      <SectionHeader section="reviews" testID={reviewsTestIds.section} />
      <View style={styles.blocks}>
        <View style={styles.head}>
          <ChipGroup
            layout="scroll"
            mode="single"
            onChange={vm.onOwnerFilterChange}
            options={choices}
            testID={reviewsTestIds.ownerFilter}
            value={vm.ownerFilter}
          />
          {vm.ownerId && data && !vm.isDisabled ? (
            <Button.Secondary
              icon="cog-outline"
              label={t("investment.reviews.window", { months: vm.months })}
              onPress={vm.onSettings}
              testID={reviewsTestIds.settingsButton}
            />
          ) : null}
        </View>
        {vm.readOnlyScope.readOnly ? (
          <ReadOnlyNotice message={t("family.archived.banner")} />
        ) : null}
        {renderBody()}
      </View>
    </Screen>
  );
}

export default Wide;
