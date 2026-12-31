import { View } from "react-native";

import {
  Button,
  ExpenseCandidateRow,
  ExpenseSectionLabel,
  SearchField,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { LinkExpensesVM } from "../hooks";
import { CandidateRowModel } from "../models/linkExpensesModel";

const ids = routineTestIds.linkExpenses;

interface Props {
  compact: boolean;
  vm: LinkExpensesVM;
}

// Spec 187 FR 3-5 (artboards "Web · Rotina Gastos" modal, "Celular · Gastos" sheet): the left column of the dialog and the body
// of the phone sheet: the search, the suggestions (first page only), the 90 day list, "Load more" and "Show more days".
function CandidateList({ compact, vm }: Props) {
  const { t } = useTranslation();
  const gap = compact ? 12 : 14;

  function renderRow(row: CandidateRowModel) {
    return (
      <ExpenseCandidateRow
        amount={row.amount}
        description={row.description}
        key={row.key}
        linkedLabel={row.linkedLabel}
        meta={row.meta}
        onPress={() => vm.onToggle(row.key)}
        selected={row.selected}
        size={compact ? "compact" : "wide"}
        testID={ids.candidate(row.groupId)}
      />
    );
  }

  function suggestionsLabel() {
    const title = t("routines.linkExpenses.suggestions");

    return (
      compact
        ? title
        : `${title} · ${t("routines.linkExpenses.suggestionsNote")}`
    ).toUpperCase();
  }

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    if (vm.loadError && vm.items.length + vm.suggestions.length === 0) {
      return (
        <Text.Caption
          testID={ids.error}
          tone="expense"
          value={t("routines.linkExpenses.error")}
        />
      );
    }

    if (vm.items.length + vm.suggestions.length === 0) {
      return (
        <Text.Body
          align="center"
          testID={ids.empty}
          tone="secondary"
          value={t("routines.linkExpenses.empty")}
        />
      );
    }

    return (
      <>
        {vm.suggestions.length > 0 ? (
          <View style={{ gap }}>
            <ExpenseSectionLabel
              label={suggestionsLabel()}
              size={compact ? "compact" : "default"}
              testID={ids.suggestions}
              tone="suggestions"
            />
            {vm.suggestions.map(renderRow)}
          </View>
        ) : null}
        {vm.items.length > 0 ? (
          <View style={{ gap }}>
            <ExpenseSectionLabel
              label={t("routines.linkExpenses.allDays", {
                days: vm.days,
              }).toUpperCase()}
              size={compact ? "compact" : "default"}
              testID={ids.all}
              tone="muted"
            />
            {vm.items.map(renderRow)}
          </View>
        ) : null}
        {vm.hasMore ? (
          <Button.Outline
            fullWidth
            label={t("routines.linkExpenses.loadMore")}
            loading={vm.isLoadingMore}
            onPress={vm.onLoadMore}
            size={compact ? "dialog" : "link"}
            strong
            testID={ids.loadMore}
          />
        ) : null}
        {vm.loadError ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t("routines.linkExpenses.error")}
          />
        ) : null}
      </>
    );
  }

  function renderPeriod() {
    if (vm.isLoading) {
      return null;
    }

    return vm.canExtend ? (
      <Button.Ghost
        label={t("routines.linkExpenses.earlier", { days: 90 })}
        onPress={vm.onExtend}
        testID={ids.period}
      />
    ) : (
      <Text.Caption
        testID={ids.period}
        tone="secondary"
        value={t("routines.linkExpenses.earlierLimit")}
      />
    );
  }

  return (
    <View style={{ gap }}>
      <SearchField
        clearLabel={t("routines.linkExpenses.searchClear")}
        onChangeText={vm.onQueryChange}
        placeholder={t("routines.linkExpenses.searchPlaceholder")}
        testID={ids.search}
        value={vm.query}
      />
      {renderBody()}
      {renderPeriod()}
    </View>
  );
}

export default CandidateList;
