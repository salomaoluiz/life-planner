import { ScrollView, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  DashedNote,
  Divider,
  ExistingTasksBox,
  PickOption,
  TemplateTaskRow,
  Text,
  useDensity,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { AddFromTemplateVM } from "../hooks";
import styles from "../styles";

const ids = routineTestIds.addTemplate;
const DIALOG_WIDTH = 1040;
const DIALOG_HEIGHT = 740;

// "Web · Adicionar tarefas de um modelo" (1040x740, two columns: the templates, then their tasks and the ones the routine
// already has) and the phone sheet (the same content, stacked, with a sticky confirm button).
function Wide({ vm }: AdaptiveViewProps<AddFromTemplateVM>) {
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function picker() {
    return (
      <View style={compact ? styles.pickerCompact : styles.picker}>
        <View style={styles.pickLabel}>
          <Text.Caption
            size={12}
            tone="secondary"
            value={t("routines.addTemplate.pick")}
            weight="800"
          />
        </View>
        {vm.list.map((item) => (
          <PickOption
            key={item.id}
            label={item.name}
            meta={item.meta}
            onPress={() => vm.onPick(item.id)}
            selected={item.selected}
            testID={ids.pick(item.id)}
          />
        ))}
        <Text.Caption
          lineHeight={18}
          size={12}
          tone="secondary"
          value={t("routines.addTemplate.hint")}
          weight="600"
        />
      </View>
    );
  }

  function tasks() {
    return (
      <View style={compact ? styles.tasksCompact : styles.tasks}>
        <Text.Heading
          accessibilityRole="header"
          size={15}
          value={t("routines.addTemplate.tasks")}
          weight="800"
        />
        {vm.rows.map((row) => (
          <TemplateTaskRow
            checked={row.checked}
            compact={compact}
            includeLabel={t("routines.review.include", { name: row.name })}
            key={row.index}
            name={row.name}
            onToggle={() => vm.onToggle(row.index)}
            room={
              row.room
                ? { ...row.room, testID: ids.room(row.index) }
                : undefined
            }
            summary={
              row.checked
                ? row.summary
                : `${row.summary} · ${t("routines.addTemplate.unticked")}`
            }
            testID={ids.task(row.index)}
            weightLabel={row.checked ? row.weightLabel : undefined}
          />
        ))}
        {vm.createsRooms ? (
          <DashedNote
            testID={routineTestIds.templates.rooms}
            text={vm.createsRooms}
          />
        ) : null}
        {vm.existing.length > 0 ? (
          <>
            <View style={styles.existingLabel}>
              <Text.Body
                size={13}
                value={t("routines.addTemplate.existing")}
                weight="800"
              />
            </View>
            <ExistingTasksBox
              lines={vm.existing.map((name) =>
                t("routines.addTemplate.existingLine", {
                  name,
                  reason: t("routines.addTemplate.sameName"),
                }),
              )}
              testID={ids.existing}
            />
          </>
        ) : null}
        {vm.errorKey ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.errorKey)}
          />
        ) : null}
      </View>
    );
  }

  const confirm = (
    <Button.Primary
      disabled={!vm.canAdd}
      fullWidth={compact}
      label={vm.confirmLabel}
      loading={vm.isAdding}
      onPress={vm.onConfirm}
      size={compact ? "cta" : "footer"}
      strong
      testID={ids.confirm}
    />
  );

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={confirm}
      footerSecondary={
        compact ? undefined : (
          <Button.Outline
            label={t("routines.form.cancel")}
            onPress={vm.onCancel}
            size="footer"
            strong
            testID={ids.cancel}
          />
        )
      }
      footerStart={
        compact ? undefined : (
          <Text.Caption
            size={13}
            testID={ids.count}
            tone="secondary"
            value={vm.footer}
            weight="700"
          />
        )
      }
      frame="templates"
      onClose={vm.onCancel}
      paneScroll={!compact}
      presentation="inline"
      size="form"
      subtitle={compact ? undefined : vm.subtitle}
      testID={ids.screen}
      title={t("routines.addTemplate.title")}
      visible
      wideHeight={DIALOG_HEIGHT}
      wideMaxWidth={DIALOG_WIDTH}
    >
      {compact ? (
        <View style={styles.stack}>
          {picker()}
          {tasks()}
        </View>
      ) : (
        <View style={styles.columns}>
          <ScrollView
            contentContainerStyle={styles.left}
            showsVerticalScrollIndicator={false}
            style={styles.leftScroll}
          >
            {picker()}
          </ScrollView>
          <Divider vertical />
          <ScrollView
            contentContainerStyle={styles.right}
            showsVerticalScrollIndicator={false}
            style={styles.rightScroll}
          >
            {tasks()}
          </ScrollView>
        </View>
      )}
    </BottomSheet>
  );
}

export default Wide;
