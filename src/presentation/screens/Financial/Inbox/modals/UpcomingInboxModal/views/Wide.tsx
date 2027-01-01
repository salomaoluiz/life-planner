import { ScrollView, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  EmptyState,
  ErrorState,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";

import UpcomingFilterChips from "../components/UpcomingFilterChips";
import UpcomingMonthList from "../components/UpcomingMonthList";
import UpcomingSummary from "../components/UpcomingSummary";
import { UpcomingInboxVM } from "../hooks";
import useStyles from "../styles";
import upcomingModalTestIds from "../testIds";

// Spec 172 FR 11 (artboard "Web · Próximos 12 meses"): a large dialog; the month list scrolls on the left, the summary
// (total, bars, legend, note) stays on the right.
function Wide({ vm }: AdaptiveViewProps<UpcomingInboxVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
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
      <View style={styles.summaryStack}>
        <View style={styles.chips}>
          <UpcomingFilterChips
            filter={vm.filter}
            model={model}
            onChange={vm.onFilterChange}
          />
        </View>
        {model.isEmpty ? (
          <EmptyState
            message={t("financial.inbox.upcoming.note")}
            testID={upcomingModalTestIds.empty}
            title={t("financial.inbox.upcoming.empty")}
          />
        ) : (
          <View style={styles.body}>
            <ScrollView
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              style={styles.listScroll}
            >
              <UpcomingMonthList model={model} onRowPress={vm.onRowPress} />
            </ScrollView>
            <UpcomingSummary model={model} />
          </View>
        )}
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("financial.inbox.upcoming.close")}
      onClose={vm.onClose}
      paneScroll
      presentation="inline"
      size="form"
      subtitle={
        model
          ? t("financial.inbox.upcoming.subtitle", {
              from: model.rangeFrom,
              to: model.rangeTo,
            })
          : undefined
      }
      testID={upcomingModalTestIds.sheet}
      title={t("financial.inbox.upcoming.title")}
      visible
      wideHeight={820}
      wideMaxWidth={1040}
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
