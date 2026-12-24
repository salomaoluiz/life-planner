import { AlertCard } from "@components";
import { useTranslation } from "@presentation/i18n";
import { RoutineOverdueVM } from "@screens/Routine/Overdue/hooks";
import routineTestIds from "@screens/Routine/testIds";

export interface AlertsBlockProps {
  compact: boolean;
  vm: RoutineOverdueVM;
}

const ids = routineTestIds.overdue;

// Spec 179 FR 17-21: the turn alerts ("Sam did not do the last 3 times"), with "See in Week" and "Open task".
function AlertsBlock({ compact, vm }: AlertsBlockProps) {
  const { t } = useTranslation();

  if (vm.alerts.length === 0) {
    return null;
  }

  const entries = vm.alerts.map((alert) => ({
    actions: [
      {
        label: t("routines.alert.seeWeek"),
        onPress: vm.onSeeWeek,
        testID: ids.alertWeek(alert.taskId, alert.userId),
      },
      ...(compact
        ? []
        : [
            {
              label: t("routines.alert.openTask"),
              onPress: () => vm.onOpenAlertTask(alert),
              testID: ids.alertOpen(alert.taskId, alert.userId),
            },
          ]),
    ],
    key: alert.key,
    line: alert.line,
    name: alert.name,
    sub: `${alert.taskName} · ${alert.dates}`,
    testID: ids.alert(alert.taskId, alert.userId),
  }));

  return (
    <AlertCard
      compact={compact}
      entries={entries}
      footnote={t("routines.alert.rule")}
      title={t("routines.alert.title")}
    />
  );
}

export default AlertsBlock;
