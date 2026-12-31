import { ScrollView, View } from "react-native";

import {
  AdaptiveViewProps,
  Avatar,
  BottomSheet,
  Chip,
  Divider,
  ErrorState,
  MarkerBar,
  StateRow,
  StatMini,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import { PersonReportVM } from "@screens/Routine/Modals/PersonReportModal/hooks";
import styles from "@screens/Routine/Modals/PersonReportModal/styles";
import routineTestIds from "@screens/Routine/testIds";

type ShownModel = NonNullable<PersonReportVM["model"]>;

const ids = routineTestIds.personReport;

// "Web · Ocorrências da pessoa" (960 wide, two columns: the numbers and the filters on the left, the rows grouped by day on
// the right) and "Celular · Ocorrências da pessoa" (a sheet: the summary line, the chips and the rows). The dialog frame is
// the kit `person` frame; the right column and the sheet body scroll inside it.
function Wide({ vm }: AdaptiveViewProps<PersonReportVM>) {
  const { t } = useTranslation();
  const { colors } = useKitTheme();
  const model = vm.model;
  const compact = useDensity().density === "compact";

  function chips(shown: ShownModel) {
    return (
      <View
        style={compact ? styles.chipsScroll : styles.filters}
        testID={ids.filters}
      >
        {shown.chips.map((chip) => (
          <Chip
            key={chip.filter}
            label={chip.label}
            onPress={() => vm.onFilter(chip.filter)}
            selected={vm.filter === chip.filter}
            snug
            strong
            testID={ids.filter(chip.filter)}
            variant="ink"
          />
        ))}
      </View>
    );
  }

  function list(shown: ShownModel) {
    return (
      <View style={styles.list}>
        {shown.isEmpty ? (
          <Text.Body
            size={14}
            testID={ids.empty}
            tone="secondary"
            value={t("routines.personReport.empty")}
            weight="700"
          />
        ) : null}
        {shown.groups.map((group) => (
          <View key={group.heading} style={styles.group}>
            <Text.Caption
              size={12}
              tone="secondary"
              value={group.heading}
              weight="800"
            />
            {group.rows.map((row) => (
              <StateRow
                accessibilityLabel={row.aria}
                compact={compact}
                key={row.key}
                line={row.line}
                onPress={() => vm.onItem(row.taskId, row.dueDate)}
                state={row.state}
                stateLabel={row.stateLabel}
                testID={ids.item(row.taskId, row.dueDate)}
                title={row.title}
              />
            ))}
          </View>
        ))}
        <Text.Caption
          size={12}
          testID={ids.truncated}
          tone="secondary"
          value={shown.footer}
          weight="600"
        />
      </View>
    );
  }

  function load(shown: ShownModel) {
    const bar = shown.load;

    if (!bar) {
      return null;
    }

    return (
      <View style={styles.loadBlock}>
        <View style={styles.rowBetween}>
          <Text.Caption
            size={12}
            tone="secondary"
            value={t("routines.summary.person.load")}
            weight="700"
          />
          <Text.Caption
            size={12}
            tone="secondary"
            value={bar.label}
            weight="700"
          />
        </View>
        <MarkerBar
          fillRatio={bar.ratio}
          height={10}
          label={bar.label}
          markerRatio={bar.fairRatio}
          tone="warning"
        />
        {shown.report.person.fairShare === null ? null : (
          <Text.Caption
            size={11}
            tone="secondary"
            value={t("routines.summary.person.fairShare", {
              value: `~${shown.report.person.fairShare}`,
            })}
            weight="600"
          />
        )}
      </View>
    );
  }

  function numbers(shown: ShownModel) {
    const rate = shown.rate;
    const covering = shown.covering;

    return (
      <View style={styles.numbers}>
        <View style={styles.rateTile}>
          <Text.Caption
            color={colors.income}
            size={13}
            value={rate.title}
            weight="700"
          />
          <Text.Display
            size={32}
            testID={ids.rate}
            value={rate.value}
            weight="800"
          />
          <Text.Caption
            size={12}
            testID={ids.counts}
            tone="secondary"
            value={rate.caption}
            weight="600"
          />
        </View>
        <View style={styles.mini}>
          <StatMini
            label={t("routines.summary.person.done")}
            testID={ids.done}
            value={String(shown.report.person.done)}
          />
          <StatMini
            label={t("routines.summary.person.skipped")}
            testID={ids.skipped}
            value={String(shown.report.person.skipped)}
          />
          <StatMini
            label={t("routines.summary.person.missed")}
            testID={ids.missed}
            tone="expense"
            value={String(shown.report.person.missed)}
          />
        </View>
        {load(shown)}
        {covering ? (
          <View style={styles.covering}>
            <Text.Caption
              size={13}
              testID={ids.covering}
              tone="secondary"
              value={covering.others}
              weight="600"
            />
            <Text.Caption
              size={13}
              testID={ids.coveringBy}
              tone="secondary"
              value={covering.by}
              weight="600"
            />
          </View>
        ) : null}
        <View style={styles.spacer} />
        {chips(shown)}
      </View>
    );
  }

  function body() {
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

    if (vm.isLoading || !model) {
      return (
        <View testID={ids.loading}>
          <Skeleton.Card />
          <Skeleton.Card />
        </View>
      );
    }

    if (compact) {
      return (
        <View style={styles.sheetBody}>
          <Text.Caption
            size={13}
            tone="secondary"
            value={model.summaryLine}
            weight="700"
          />
          {chips(model)}
          {list(model)}
        </View>
      );
    }

    return (
      <View style={styles.columns}>
        <View style={styles.left}>{numbers(model)}</View>
        <Divider vertical />
        <ScrollView
          contentContainerStyle={styles.rightContent}
          showsVerticalScrollIndicator={false}
          style={styles.right}
        >
          {list(model)}
        </ScrollView>
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      frame="person"
      headerTrailing={
        compact && model ? (
          <Text.Display
            size={22}
            testID={ids.rate}
            value={model.rate.value}
            weight="800"
          />
        ) : undefined
      }
      leading={
        model ? (
          <Avatar
            diameter={compact ? 36 : 40}
            initialSize={compact ? 14 : 15}
            name={model.name}
            solid={model.report.person.kind === "VIEWER" ? "accent" : "warning"}
          />
        ) : undefined
      }
      onClose={vm.onClose}
      paneScroll={!compact}
      presentation="inline"
      size="form"
      subtitle={model?.subtitle}
      testID={ids.modal}
      title={model?.name ?? ""}
      visible
      wideMaxWidth={960}
    >
      {body()}
    </BottomSheet>
  );
}

export default Wide;
