import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  EmptyState,
  ErrorState,
  Text,
} from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import Skeleton from "@components/Skeleton";
import { DEFAULT_CURRENCY } from "@domain/entities/financial/Currency";
import { useLocaleTag, useTranslation } from "@presentation/i18n";

import UpcomingFilterChips from "../components/UpcomingFilterChips";
import UpcomingMonthList from "../components/UpcomingMonthList";
import { UpcomingInboxVM } from "../hooks";
import useStyles from "../styles";
import upcomingModalTestIds from "../testIds";

// Spec 172 FR 11 (artboard "Mobile · Próximos 12 meses"): a bottom sheet in one column; under the title a summary
// line, the chips, then the month list. No chart.
function Compact({ vm }: AdaptiveViewProps<UpcomingInboxVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { model } = vm;

  function renderBody() {
    if (vm.isError) {
      return (
        <ErrorState
          message={t("financial.inbox.upcoming.loadError")}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
          testID={upcomingModalTestIds.error}
        />
      );
    }
    if (!model) {
      return (
        <View testID={upcomingModalTestIds.loading}>
          <Skeleton.Card />
        </View>
      );
    }

    return (
      <View style={styles.compactBody}>
        <Text.Caption
          testID={upcomingModalTestIds.summaryLine}
          tone="secondary"
          value={t("financial.inbox.upcoming.sheetSummary", {
            amount: formatAmount(model.total, languageTag, DEFAULT_CURRENCY),
            count: model.count,
          })}
        />
        <UpcomingFilterChips
          filter={vm.filter}
          model={model}
          onChange={vm.onFilterChange}
        />
        {model.isEmpty ? (
          <EmptyState
            message={t("financial.inbox.upcoming.note")}
            testID={upcomingModalTestIds.empty}
            title={t("financial.inbox.upcoming.empty")}
          />
        ) : (
          <UpcomingMonthList compact model={model} onRowPress={vm.onRowPress} />
        )}
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("financial.inbox.upcoming.close")}
      onClose={vm.onClose}
      presentation="inline"
      size="dialog"
      testID={upcomingModalTestIds.sheet}
      title={t("financial.inbox.upcoming.title")}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Compact;
