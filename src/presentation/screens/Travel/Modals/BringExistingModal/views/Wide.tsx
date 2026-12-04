import { View } from "react-native";

import {
  AdaptiveViewProps,
  AmountText,
  BottomSheet,
  Button,
  Checkbox,
  ChipGroup,
  DateField,
  EmptyState,
  ErrorState,
  FormColumns,
  ListItem,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { TripCandidateSource } from "@domain/entities/travel/TripExpenseEntities";
import { useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { toPickerDate } from "@screens/Travel/models/tripDates";
import travelTestIds from "@screens/Travel/testIds";

import { BringExistingVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.bring;

// Spec 144 section 8: web and tablet a two column sheet (filters left, the selectable list right), the phone a one
// column bottom sheet; the primary button stays in the footer.
function Wide({ vm }: AdaptiveViewProps<BringExistingVM>) {
  const { t } = useTranslation();
  const { styles } = useStyles();

  function filters() {
    return (
      <View style={styles.column}>
        <TextField
          label={t("travel.bring.search")}
          onChangeText={vm.onSearchChange}
          testID={ids.search}
          value={vm.search}
        />
        <View style={styles.dates}>
          <View style={styles.dateField}>
            <DateField
              label={t("travel.bring.from")}
              onChange={vm.onFromChange}
              testID={ids.from}
              value={vm.from ? toPickerDate(vm.from) : undefined}
            />
          </View>
          <View style={styles.dateField}>
            <DateField
              label={t("travel.bring.to")}
              onChange={vm.onToChange}
              testID={ids.to}
              value={vm.to ? toPickerDate(vm.to) : undefined}
            />
          </View>
        </View>
        <Text.Caption
          tone="secondary"
          value={t("travel.bring.periodDefault")}
        />
        {vm.isFamilyTrip ? (
          <ChipGroup
            label={t("travel.bring.sourceTitle")}
            mode="single"
            onChange={(value) =>
              vm.onSourceChange(value as TripCandidateSource)
            }
            options={[
              { label: t("travel.bring.sourceAll"), value: "ALL" },
              { label: t("travel.bring.sourceFamily"), value: "FAMILY" },
              { label: t("travel.bring.sourcePersonal"), value: "PERSONAL" },
            ]}
            testID={ids.source}
            value={vm.source}
          />
        ) : null}
        <Text.Caption tone="secondary" value={t("travel.bring.groupHint")} />
      </View>
    );
  }

  function list() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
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
    if (vm.isEmpty) {
      return (
        <EmptyState
          icon="wallet-outline"
          message={t("travel.bring.empty")}
          testID={ids.empty}
          title={t("travel.bring.empty")}
        />
      );
    }

    return (
      <View style={styles.list}>
        <View style={styles.listHeader}>
          <Text.Caption
            tone="secondary"
            value={t(pluralKey("travel.bring.results", vm.count), {
              count: vm.count,
            })}
          />
          <Text.Caption
            tone="secondary"
            value={t(pluralKey("travel.bring.selected", vm.selectedCount), {
              count: vm.selectedCount,
            })}
          />
        </View>
        {vm.rows.map((row) => (
          <ListItem
            divider
            inset
            key={row.key}
            leading={
              <Checkbox
                checked={row.checked}
                label={row.candidate.description}
                onChange={() => vm.onToggle(row.key)}
                testID={`${ids.item}-${row.candidate.groupId}`}
              />
            }
            onPress={() => vm.onToggle(row.key)}
            subtitle={[
              row.dateLabel,
              row.sourceName,
              row.detailKey ? t(row.detailKey, row.detailParams) : undefined,
            ]
              .filter(Boolean)
              .join(" · ")}
            testID={ids.item}
            title={row.candidate.description}
            trailing={
              <View style={styles.trailing}>
                <AmountText
                  currency={row.currency}
                  type="EXPENSE"
                  value={row.candidate.value}
                />
              </View>
            }
          />
        ))}
        {vm.hasMore ? (
          <Button.Secondary
            fullWidth
            label={t("travel.bring.loadMore")}
            loading={vm.isLoadingMore}
            onPress={vm.onLoadMore}
            testID={ids.loadMore}
          />
        ) : null}
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={vm.selectedCount === 0}
          fullWidth
          label={t("travel.bring.submit", { count: vm.selectedCount })}
          loading={vm.isSubmitting}
          onPress={vm.onSubmit}
          size="lg"
          testID={ids.submit}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("travel.bring.cancel")}
          onPress={vm.onClose}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="wizard"
      subtitle={t("travel.bring.hint")}
      testID={ids.sheet}
      title={t("travel.bring.title", { name: vm.tripName })}
      visible
    >
      <FormColumns left={filters()} right={list()} />
    </BottomSheet>
  );
}

export default Wide;
