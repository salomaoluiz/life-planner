import { View } from "react-native";

import { IconButton, PillSwitch, SurfaceBlock, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import { RoutineSummaryVM } from "@screens/Routine/Summary/hooks";
import styles from "@screens/Routine/Summary/styles";
import routineTestIds from "@screens/Routine/testIds";

export interface PeriodBarProps {
  compact?: boolean;
  vm: RoutineSummaryVM;
}

const ids = routineTestIds.summary;
const ARROW = { cornerRadius: 12, diameter: 44, size: 18 } as const;

// "Web · Resumo" and "Celular · Resumo do mês": the Week | Month switch, the arrows (44, radius 12) and the title with its
// subtitle. The switch is plain pressables (aria-pressed), asserted by id plus visible text; the arrows stop at both ends of
// the 12 months.
function PeriodBar({ compact, vm }: PeriodBarProps) {
  const { t } = useTranslation();
  const model = vm.model;

  if (!model) {
    return null;
  }

  const { arrows, period } = model;
  const switcher = (
    <PillSwitch
      accessibilityLabel={t("routines.summary.kindLabel")}
      onChange={(value) => vm.onKind(value === "MONTH" ? "MONTH" : "WEEK")}
      options={(["WEEK", "MONTH"] as const).map((kind) => ({
        label: t(`routines.summary.kind.${kind}`),
        testID: ids.kind(kind),
        value: kind,
      }))}
      stretch={compact}
      testID={ids.kinds}
      value={vm.kind}
    />
  );
  const prev = (
    <IconButton
      accessibilityLabel={t("routines.summary.period.prev")}
      cornerRadius={ARROW.cornerRadius}
      diameter={ARROW.diameter}
      disabled={!arrows.prev}
      name="chevron-left"
      onPress={vm.onPrev}
      size={ARROW.size}
      testID={ids.periodPrev}
      variant="outlined"
    />
  );
  const next = (
    <IconButton
      accessibilityLabel={t("routines.summary.period.next")}
      cornerRadius={ARROW.cornerRadius}
      diameter={ARROW.diameter}
      disabled={!arrows.next}
      name="chevron-right"
      onPress={vm.onNext}
      size={ARROW.size}
      testID={ids.periodNext}
      variant="outlined"
    />
  );

  if (compact) {
    return (
      <SurfaceBlock variant="barPhone">
        <View style={styles.periodCompact}>
          {switcher}
          <View style={styles.periodRow}>
            {prev}
            <View style={styles.periodTextCompact}>
              <Text.Heading
                size={16}
                testID={ids.periodTitle}
                value={period.title}
                weight="800"
              />
              <Text.Caption
                size={12}
                testID={ids.periodSubtitle}
                tone="secondary"
                value={period.subtitle}
                weight="700"
              />
            </View>
            {next}
          </View>
        </View>
      </SurfaceBlock>
    );
  }

  return (
    <SurfaceBlock variant="bar">
      <View style={styles.period}>
        {switcher}
        {prev}
        <View style={styles.periodText}>
          <Text.Heading
            size={17}
            testID={ids.periodTitle}
            value={period.title}
            weight="800"
          />
          <Text.Caption
            size={12}
            testID={ids.periodSubtitle}
            tone="secondary"
            value={period.subtitle}
            weight="700"
          />
        </View>
        {next}
        <View style={styles.grow} />
        <Text.Caption
          size={12}
          tone="secondary"
          value={t("routines.summary.period.lookback")}
          weight="700"
        />
      </View>
    </SurfaceBlock>
  );
}

export default PeriodBar;
