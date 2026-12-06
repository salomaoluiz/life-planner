import { View } from "react-native";

import {
  AdaptiveViewProps,
  Button,
  Card,
  Chip,
  ComparisonTable,
  EmptyState,
  ErrorState,
  Screen,
  Text,
  useDensity,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import SectionHeader from "@screens/Travel/Layout/components/SectionHeader";
import { chipTag, compareRows } from "@screens/Travel/models/compareModel";
import { percentLabel } from "@screens/Travel/models/reportModel";
import travelTestIds from "@screens/Travel/testIds";

import { CompareVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.compare;
const SUBTITLE_TONE = {
  cancelled: "expense",
  partial: "income",
  status: "secondary",
} as const;

function Wide({ vm }: AdaptiveViewProps<CompareVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function money(cents: number): string {
    const text = formatAmount(cents, vm.languageTag, "BRL");

    // The phone shows rounded values (no cents).
    return compact ? text.replace(/[.,]\d{2}(?=\D*$)/, "") : text;
  }

  function hintText(): string {
    if (vm.hint === "min") {
      return t("travel.compare.minHint");
    }

    return t(
      vm.hint === "max" ? "travel.compare.maxHint" : "travel.compare.hint",
    );
  }

  function chipLabel(id: string): string {
    const trip = vm.candidates.find((item) => item.id === id);

    return trip?.name ?? id;
  }

  function renderChips() {
    return (
      <Card>
        <View style={styles.section}>
          <Text.Overline
            testID={ids.hint}
            value={t("travel.compare.count", { count: vm.selected.length })}
          />
          <View style={styles.chips}>
            {vm.candidates.map((trip, index) => {
              const selected = vm.selected.includes(trip.id);
              const tag = chipTag(trip.status);
              const tagText =
                tag === "status"
                  ? t(`travel.status.${trip.status}`)
                  : t(`travel.compare.${tag}`);

              return (
                <Chip
                  accessibilityLabel={`${trip.name} · ${tagText}`}
                  disabled={!selected && vm.selected.length >= 4}
                  key={trip.id}
                  label={`${trip.name} · ${tagText}`}
                  onPress={() => vm.onToggle(trip.id)}
                  selected={selected}
                  testID={ids.chip(index)}
                />
              );
            })}
          </View>
          <Text.Caption tone="secondary" value={hintText()} />
          {vm.hasMore ? (
            <Button.Ghost
              inline
              label={t("travel.compare.loadMore")}
              onPress={vm.onLoadMore}
              testID={ids.loadMore}
            />
          ) : null}
        </View>
      </Card>
    );
  }

  function renderTable() {
    if (!vm.ready) {
      return (
        <EmptyState
          icon="chart-bar"
          message={t("travel.compare.chooseMore")}
          testID={ids.empty}
          title={t("travel.compare.section")}
        />
      );
    }
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
          testID={ids.error}
        />
      );
    }
    if (!vm.compare) {
      return <Skeleton.Card testID={ids.table} />;
    }

    const rows = compareRows(
      vm.compare,
      vm.selected,
      {
        budgetUsed: t("travel.compare.budgetUsed"),
        categoryPerDay: (amount) =>
          t("travel.compare.categoryPerDay", { amount }),
        days: t("travel.compare.days"),
        highest: t("travel.compare.highest"),
        lowest: t("travel.compare.lowest"),
        noCategory: t("travel.compare.noCategory"),
        perDay: t("travel.compare.perDay"),
        perPerson: t("travel.compare.perPerson"),
        perPersonDay: t("travel.compare.perPersonDay"),
        total: t("travel.compare.total"),
        travelers: t("travel.compare.travelers"),
      },
      { money, percent: percentLabel },
    );

    return (
      <Card>
        <View style={styles.section}>
          <ComparisonTable
            accessibilityLabel={t("travel.compare.section")}
            columns={vm.selected.flatMap((id) => {
              const trip = vm.compare?.trips.find((item) => item.id === id);

              if (!trip) {
                return [];
              }

              const tag = chipTag(trip.status);

              return [
                {
                  id,
                  subtitle:
                    tag === "status"
                      ? t(`travel.status.${trip.status}`)
                      : `${t(`travel.status.${trip.status}`)} · ${t(`travel.compare.${tag}`)}`,
                  subtitleTone: SUBTITLE_TONE[tag],
                  title: trip.name || chipLabel(id),
                },
              ];
            })}
            labelHeader={t("travel.compare.metric")}
            rows={rows}
            testID={ids.table}
          />
          <Text.Caption tone="secondary" value={t("travel.compare.legend")} />
        </View>
      </Card>
    );
  }

  function renderContent() {
    if (vm.candidates.length > 0) {
      return (
        <>
          {renderChips()}
          {renderTable()}
        </>
      );
    }

    return vm.isLoading ? (
      <Skeleton.Card />
    ) : (
      <EmptyState
        icon="airplane"
        message={t("travel.compare.noTrips")}
        title={t("travel.compare.section")}
      />
    );
  }

  return (
    <Screen scroll testID={ids.screen}>
      <View style={styles.screen}>
        <SectionHeader
          section="compare"
          subtitle={t("travel.compare.subtitle")}
        />
        {renderContent()}
      </View>
    </Screen>
  );
}

export default Wide;
