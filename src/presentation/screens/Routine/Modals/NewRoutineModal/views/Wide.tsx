import { ScrollView, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Chip,
  ChooseCard,
  DashedNote,
  Divider,
  ErrorState,
  GroupOption,
  IconButton,
  ReviewIconRow,
  ScratchCard,
  TemplateCard,
  TemplateTaskRow,
  Text,
  TextField,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import FrequencyKindButtons from "@screens/Routine/components/FrequencyKindButtons";
import OwnerChips from "@screens/Routine/components/OwnerChips";
import RoutineColorPicker from "@screens/Routine/components/RoutineColorPicker";
import RoutineIconPicker from "@screens/Routine/components/RoutineIconPicker";
import FrequencyFields from "@screens/Routine/Modals/TaskFormModal/components/FrequencyFields";
import TimeOfDayField from "@screens/Routine/Modals/TaskFormModal/components/TimeOfDayField";
import { formatTimeInput } from "@screens/Routine/Modals/TaskFormModal/models/taskFormMapping";
import routineTestIds from "@screens/Routine/testIds";

import { NewRoutineVM } from "../hooks";
import styles from "../styles";

const ids = routineTestIds.newRoutine;
const review = routineTestIds.review;
const DIALOG_WIDTH = 1120;
const DIALOG_HEIGHT = 820;
const BACK = 40;
const BACK_COMPACT = 44;
const RADIUS = 12;

// "Web · Nova rotina: escolher e revisar" (1120x820, two columns: the groups and the templates, then the routine fields and the
// tasks) and "Celular · Nova rotina por modelo" (a sheet: the choice, then one stacked review with a sticky create button).
function Wide({ vm }: AdaptiveViewProps<NewRoutineVM>) {
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";
  const reviewing = vm.step === "review";

  function chooseLeft() {
    return (
      <View style={styles.leftChoose}>
        <ScratchCard
          hint={t("routines.new.scratchHint")}
          label={t("routines.new.scratch")}
          onPress={vm.onScratch}
          testID={ids.scratch}
        />
        <View style={styles.sectionLabel}>
          <Text.Caption
            size={12}
            tone="secondary"
            value={t("routines.new.templates")}
            weight="800"
          />
        </View>
        {vm.chooseGroups.map((group) => (
          <GroupOption
            color={group.dotColor}
            count={group.count}
            key={group.key}
            label={group.label}
            onPress={() => vm.onGroup(group.key)}
            selected={group.selected}
            testID={ids.group(group.key)}
          />
        ))}
      </View>
    );
  }

  function chooseCards() {
    return (
      <View
        style={compact ? styles.cardsCompact : styles.cards}
        testID={ids.list}
      >
        {vm.chooseCards.map((card) =>
          compact ? (
            <TemplateCard
              bordered
              color={card.tileColor}
              icon={card.icon}
              key={card.id}
              meta={card.count}
              name={card.name}
              onUse={() => vm.onUse(card)}
              preview={card.preview}
              testID={`routines.new.card.${card.id}`}
              tint={card.tint}
              useLabel={t("routines.new.use")}
              useTestID={ids.use(card.id)}
              variant="tap"
            />
          ) : (
            <ChooseCard
              color={card.tileColor}
              icon={card.icon}
              key={card.id}
              lines={card.lines}
              meta={card.meta}
              name={card.name}
              onUse={() => vm.onUse(card)}
              testID={`routines.new.card.${card.id}`}
              tint={card.tint}
              useLabel={t("routines.new.use")}
              useTestID={ids.use(card.id)}
            />
          ),
        )}
      </View>
    );
  }

  function chooseBody() {
    if (vm.errorLoading) {
      return (
        <ErrorState
          message={t("routines.templates.error")}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
        />
      );
    }

    if (vm.isLoading) {
      return (
        <View>
          <Skeleton.Card />
          <Skeleton.Card />
        </View>
      );
    }

    if (compact) {
      return (
        <View style={styles.compactBody}>
          <ScratchCard
            compact
            hint={t("routines.new.scratchHint")}
            label={t("routines.new.scratch")}
            onPress={vm.onScratch}
            testID={ids.scratch}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipsScroll}>
              {vm.chooseGroups.map((group) => (
                <Chip
                  key={group.key}
                  label={group.label}
                  onPress={() => vm.onGroup(group.key)}
                  selected={group.selected}
                  strong
                  testID={ids.group(group.key)}
                  variant="ink"
                />
              ))}
            </View>
          </ScrollView>
          {chooseCards()}
        </View>
      );
    }

    return (
      <View style={styles.columns}>
        {chooseLeft()}
        <Divider vertical />
        <ScrollView
          contentContainerStyle={styles.rightChoose}
          showsVerticalScrollIndicator={false}
          style={styles.right}
        >
          {chooseCards()}
        </ScrollView>
      </View>
    );
  }

  function fields() {
    return (
      <>
        <TextField
          error={
            vm.nameTaken ? t("routines.errors.ROUTINE_NAME_TAKEN") : undefined
          }
          label={t("routines.form.name")}
          maxLength={60}
          onChangeText={vm.onNameChange}
          testID={review.name}
          value={vm.name}
        />
        <OwnerChips
          chips={vm.ownerChips}
          onChange={vm.onOwnerChange}
          tall
          testID={review.owner}
          value={vm.ownerId}
        />
        {compact ? (
          <ReviewIconRow
            changeLabel={t("routines.review.change")}
            color={vm.routineColor}
            icon={vm.icon}
            iconLabel={t("routines.review.colorIcon")}
            onPress={vm.onIconToggle}
            open={vm.iconOpen}
            testID={review.iconChange}
            tint={vm.iconTint}
          />
        ) : null}
        {compact && !vm.iconOpen ? null : (
          <View testID={review.swatches}>
            <RoutineColorPicker
              extraOption={vm.colorExtra}
              onChange={vm.onColorChange}
              ring
              value={vm.routineColor}
            />
          </View>
        )}
        {compact ? null : (
          <ReviewIconRow
            changeLabel={t("routines.review.change")}
            color={vm.routineColor}
            icon={vm.icon}
            iconLabel={vm.icon}
            onPress={vm.onIconToggle}
            open={vm.iconOpen}
            testID={review.iconChange}
            tint={vm.iconTint}
          />
        )}
        {vm.iconOpen ? (
          <View testID={review.icon}>
            <RoutineIconPicker onSelect={vm.onIconChange} selected={vm.icon} />
          </View>
        ) : null}
        <TextField
          counter={`${vm.description.length}/${vm.descriptionMax}`}
          label={t("routines.form.description")}
          maxLength={vm.descriptionMax}
          minLines={3}
          multiline
          onChangeText={vm.onDescriptionChange}
          testID={review.description}
          value={vm.description}
        />
        <Text.Caption
          lineHeight={18}
          size={12}
          tone="secondary"
          value={t("routines.review.assigneesLater")}
          weight="600"
        />
      </>
    );
  }

  function adjustPanel(row: NewRoutineVM["rows"][number]) {
    const form = row.form;
    function patch(values: Parameters<NewRoutineVM["onAdjustChange"]>[1]) {
      vm.onAdjustChange(row.index, values);
    }

    return (
      <View style={styles.adjust} testID={review.adjustPanel(row.index)}>
        <Divider />
        <View style={compact ? styles.adjustCompact : styles.adjustColumns}>
          <View style={compact ? undefined : styles.adjustColumn}>
            <FrequencyKindButtons
              onChange={(frequency) => patch({ frequency })}
              value={form.frequency}
            />
            <FrequencyFields
              onEveryIntervalChange={(everyInterval) =>
                patch({ everyInterval })
              }
              onEveryUnitChange={(everyUnit) => patch({ everyUnit })}
              onOnceDateChange={() => undefined}
              onTimesChange={(times) => patch({ times })}
              onWeekdaysChange={(weekdays) => patch({ weekdays })}
              onWeeksChange={(weeks) => patch({ weeks })}
              state={form}
            />
          </View>
          <View style={compact ? undefined : styles.adjustColumn}>
            <TimeOfDayField
              choice={form.timeChoice}
              error={vm.rowErrors.includes(row.index)}
              onChoiceChange={(timeChoice) => patch({ timeChoice })}
              onPeriodChange={(period) => patch({ period })}
              onTimeChange={(text) =>
                patch({ timeText: formatTimeInput(text) })
              }
              period={form.period}
              time={form.timeText}
            />
          </View>
        </View>
      </View>
    );
  }

  function taskRows() {
    return (
      <View style={compact ? styles.taskListCompact : styles.taskList}>
        {vm.rows.map((row) => (
          <TemplateTaskRow
            adjustLabel={t("routines.review.adjustTask", { name: row.name })}
            adjustPanel={row.open ? adjustPanel(row) : undefined}
            adjustTestID={review.adjust(row.index)}
            adjustText={t("routines.review.adjust")}
            checked={row.on}
            compact={compact}
            includeLabel={t("routines.review.include", { name: row.name })}
            key={row.id}
            name={row.name}
            onAdjust={() => vm.onAdjust(row.index)}
            onToggle={() => vm.onToggle(row.index)}
            open={row.open}
            room={
              row.room
                ? { ...row.room, testID: review.room(row.index) }
                : undefined
            }
            summary={
              compact && row.weightLabel && row.on
                ? `${row.summary} · ${row.weightLabel}`
                : row.summary
            }
            testID={review.task(row.index)}
            weightLabel={row.on ? row.weightLabel : undefined}
          />
        ))}
        {vm.createsRooms ? (
          <DashedNote
            testID={routineTestIds.templates.rooms}
            text={vm.createsRooms}
          />
        ) : null}
      </View>
    );
  }

  function reviewBody() {
    if (vm.isLoading) {
      return (
        <View>
          <Skeleton.Card />
          <Skeleton.Card />
        </View>
      );
    }

    const error = vm.errorKey ? (
      <Text.Caption
        testID={review.error}
        tone="expense"
        value={t(vm.errorKey)}
      />
    ) : null;

    if (compact) {
      return (
        <View style={styles.compactBody}>
          {fields()}
          <Text.Heading
            accessibilityRole="header"
            size={15}
            testID={review.count}
            value={vm.tasksOf}
            weight="800"
          />
          {taskRows()}
          {error}
        </View>
      );
    }

    return (
      <View style={styles.columns}>
        <ScrollView
          contentContainerStyle={styles.leftReview}
          showsVerticalScrollIndicator={false}
          style={styles.leftReviewScroll}
        >
          {fields()}
        </ScrollView>
        <Divider vertical />
        <ScrollView
          contentContainerStyle={styles.rightReview}
          showsVerticalScrollIndicator={false}
          style={styles.right}
        >
          <View style={styles.listHead}>
            <View style={styles.grow}>
              <Text.Heading
                accessibilityRole="header"
                size={15}
                value={t("routines.review.tasks")}
                weight="800"
              />
            </View>
            <Text.Caption
              size={12}
              tone="secondary"
              value={vm.weightHint}
              weight="700"
            />
          </View>
          {taskRows()}
          {error}
        </ScrollView>
      </View>
    );
  }

  function title() {
    if (!reviewing) {
      return t("routines.new.title");
    }

    return compact
      ? t("routines.review.titleShort")
      : t("routines.review.title", { name: vm.sourceName });
  }

  const create = (
    <Button.Primary
      disabled={!vm.canCreate}
      fullWidth={compact}
      label={vm.createLabel}
      loading={vm.isCreating}
      onPress={vm.onCreate}
      size={compact ? "cta" : "footer"}
      strong
      testID={review.create}
    />
  );

  return (
    <BottomSheet
      closeLabel={t("routines.review.close")}
      footer={reviewing ? create : undefined}
      footerSecondary={
        reviewing && !compact ? (
          <Button.Outline
            label={t("routines.review.back")}
            onPress={vm.onBack}
            size="footer"
            strong
            testID={ids.back}
          />
        ) : undefined
      }
      footerStart={
        reviewing && !compact ? (
          <Text.Caption
            size={13}
            testID={review.count}
            tone="secondary"
            value={vm.footer}
            weight="700"
          />
        ) : undefined
      }
      frame="templates"
      leading={
        reviewing ? (
          <IconButton
            accessibilityLabel={t("routines.new.back")}
            cornerRadius={RADIUS}
            diameter={compact ? BACK_COMPACT : BACK}
            name="chevron-left"
            onPress={vm.onBack}
            size={18}
            testID={ids.back}
            variant={compact ? "soft" : "outlined"}
          />
        ) : undefined
      }
      onClose={vm.onClose}
      paneScroll={!compact}
      presentation="inline"
      size="form"
      subtitle={
        compact
          ? undefined
          : t(
              (reviewing
                ? "routines.review.subtitle"
                : "routines.new.subtitle") as TranslationKeys,
            )
      }
      testID={reviewing ? review.screen : ids.screen}
      title={title()}
      visible
      wideHeight={DIALOG_HEIGHT}
      wideMaxWidth={DIALOG_WIDTH}
    >
      {reviewing ? reviewBody() : chooseBody()}
    </BottomSheet>
  );
}

export default Wide;
