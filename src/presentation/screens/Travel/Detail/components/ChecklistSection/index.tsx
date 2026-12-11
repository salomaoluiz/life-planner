import { View } from "react-native";

import {
  Badge,
  Button,
  Card,
  ErrorState,
  ProgressBar,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useTranslation } from "@presentation/i18n";
import ChecklistRow from "@screens/Travel/components/ChecklistRow";
import travelTestIds from "@screens/Travel/testIds";

import useStyles from "./styles";
import useChecklistSectionViewModel from "./useChecklistSectionViewModel";

const ids = travelTestIds.detail.checklist;

interface Props {
  canWrite: boolean;
  trip: Trip;
}

// Spec 155 FR 17 ("Web · Detalhe da viagem: seção Preparação"): the title, "N of M done", a late chip, a progress bar,
// up to five pending items and "See all"; read only has no add, apply or tick.
function ChecklistSection({ canWrite, trip }: Props) {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const vm = useChecklistSectionViewModel(trip, canWrite);

  function renderBody() {
    if (vm.errorKey) {
      return (
        <ErrorState
          message={t(vm.errorKey)}
          onRetry={vm.onRetry}
          retryLabel={t("travel.checklist.retry")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }
    if (vm.isEmpty) {
      return (
        <View style={styles.empty} testID={ids.empty}>
          <Text.Body
            tone="secondary"
            value={t("travel.checklist.empty.body")}
          />
          {vm.canWrite ? (
            <Button.Primary
              label={t("travel.checklist.empty.start")}
              onPress={vm.onApply}
            />
          ) : null}
        </View>
      );
    }

    return (
      <View style={styles.section}>
        <ProgressBar
          accessibilityLabel={t("travel.checklist.counts", vm.counts)}
          progress={
            vm.counts.total === 0 ? 0 : vm.counts.done / vm.counts.total
          }
        />
        {vm.rows.length === 0 ? (
          <Text.BodyStrong value={`${t("travel.checklist.allDone")} ✓`} />
        ) : (
          <>
            <Text.Overline value={t("travel.checklist.nextPending")} />
            <View style={styles.rows}>
              {vm.rows.map((item, index) => (
                <ChecklistRow
                  canWrite={vm.canWrite}
                  item={item}
                  justDone={vm.justDone.includes(item.id)}
                  key={item.id}
                  languageTag={vm.languageTag}
                  lookups={vm.lookups}
                  onPress={vm.onSeeAll}
                  onToggle={() => void vm.onToggle(item)}
                  showGroup
                  testID={ids.row(index)}
                  today={vm.today}
                  toggleTestID={ids.rowToggle(index)}
                  userId={vm.userId}
                />
              ))}
            </View>
          </>
        )}
        <Button.Ghost
          inline
          label={t("travel.checklist.seeAll", { count: vm.counts.total })}
          onPress={vm.onSeeAll}
          testID={ids.seeAll}
        />
      </View>
    );
  }

  return (
    <Card testID={ids.section}>
      <View style={styles.section}>
        <View style={styles.header}>
          <View style={styles.body}>
            <Text.Heading value={t("travel.checklist.title")} />
            {vm.counts.total > 0 ? (
              <Text.Caption
                tone="secondary"
                value={t("travel.checklist.counts", vm.counts)}
              />
            ) : null}
          </View>
          {vm.counts.late > 0 ? (
            <Badge
              label={t("travel.checklist.late", { count: vm.counts.late })}
              tone="expense"
            />
          ) : null}
          <View style={styles.actions}>
            {vm.canWrite ? (
              <>
                <Button.Secondary
                  label={t("travel.checklist.apply")}
                  onPress={vm.onApply}
                  testID={ids.apply}
                />
                <Button.Secondary
                  label={`+ ${t("travel.checklist.add")}`}
                  onPress={vm.onAdd}
                  testID={ids.add}
                />
              </>
            ) : null}
          </View>
        </View>
        {vm.toggleFailed ? (
          <Text.Caption tone="expense" value={t("travel.checklist.error")} />
        ) : null}
        {renderBody()}
      </View>
    </Card>
  );
}

export default ChecklistSection;
