import { ScrollView, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Divider,
  ModeCard,
  NoteBox,
  SelectField,
  Text,
  TextField,
  useDensity,
  WeightPill,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import OwnerChips from "@screens/Routine/components/OwnerChips";
import routineTestIds from "@screens/Routine/testIds";

import { SaveTemplateVM } from "../hooks";
import styles from "../styles";

const ids = routineTestIds.saveTemplate;
const DIALOG_WIDTH = 1040;
const DIALOG_HEIGHT = 740;

// "Web · Salvar como modelo" (1040x740, two columns: how to save and the form, then what goes into the template and what does
// not) and the phone sheet (stacked, with a sticky button).
function Wide({ vm }: AdaptiveViewProps<SaveTemplateVM>) {
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function form() {
    return (
      <View style={styles.tasks}>
        <View style={styles.modes}>
          <ModeCard
            hint={t("routines.saveTemplate.newHint")}
            label={t("routines.saveTemplate.new")}
            onPress={() => vm.onMode("NEW")}
            selected={vm.mode === "NEW"}
            testID={ids.mode("NEW")}
          />
          <ModeCard
            disabled={!vm.replaceAvailable}
            hint={
              vm.replaceAvailable
                ? t("routines.saveTemplate.replaceHint")
                : t("routines.saveTemplate.noTemplates")
            }
            label={t("routines.saveTemplate.replace")}
            onPress={() => vm.onMode("REPLACE")}
            selected={vm.mode === "REPLACE"}
            testID={ids.mode("REPLACE")}
          />
        </View>
        {vm.mode === "REPLACE" ? (
          <>
            <SelectField
              closeLabel={t("common.actions.close")}
              label={t("routines.saveTemplate.target")}
              onChange={vm.onTargetChange}
              options={vm.targetOptions}
              placeholder={t("routines.saveTemplate.targetPlaceholder")}
              sheetTitle={t("routines.saveTemplate.target")}
              testID={ids.target}
              value={vm.targetId}
            />
            <NoteBox
              testID={ids.warning}
              text={t("routines.saveTemplate.replaceWarning")}
              variant="warning"
            />
          </>
        ) : (
          <>
            <TextField
              error={
                vm.nameTaken
                  ? t("routines.errors.ROUTINE_TEMPLATE_NAME_TAKEN")
                  : undefined
              }
              label={t("routines.saveTemplate.name")}
              maxLength={vm.nameMax}
              onChangeText={vm.onNameChange}
              testID={ids.name}
              value={vm.name}
            />
            <View style={styles.hint}>
              <OwnerChips
                chips={vm.ownerChips}
                onChange={vm.onOwnerChange}
                tall
                testID={ids.owner}
                value={vm.ownerId}
              />
              {vm.ownerFamily ? (
                <Text.Caption
                  size={12}
                  tone="secondary"
                  value={t("routines.saveTemplate.familyHint")}
                  weight="600"
                />
              ) : null}
            </View>
            <TextField
              counter={`${vm.description.length}/${vm.descriptionMax}`}
              label={t("routines.saveTemplate.description")}
              maxLength={vm.descriptionMax}
              minLines={3}
              multiline
              onChangeText={vm.onDescriptionChange}
              testID={ids.description}
              value={vm.description}
            />
          </>
        )}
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

  function included() {
    return (
      <View style={styles.tasks} testID={ids.tasks}>
        <Text.Heading
          accessibilityRole="header"
          size={15}
          value={t("routines.saveTemplate.included")}
          weight="800"
        />
        {vm.rows.map((row) => (
          <View key={row.id}>
            <View style={styles.row}>
              <View style={styles.rowText}>
                <Text.Body size={14} value={row.name} weight="800" />
                <Text.Caption
                  size={12}
                  tone="secondary"
                  value={row.summary}
                  weight="600"
                />
              </View>
              <WeightPill label={row.weightLabel} />
            </View>
            <Divider />
          </View>
        ))}
        <View style={styles.notIncludedWrap}>
          <NoteBox
            text={t("routines.saveTemplate.notIncluded")}
            title={t("routines.saveTemplate.notIncludedTitle")}
            variant="panel"
          />
        </View>
      </View>
    );
  }

  const save = (
    <Button.Primary
      disabled={!vm.canSave}
      fullWidth={compact}
      label={t(
        vm.mode === "NEW"
          ? "routines.saveTemplate.save"
          : "routines.saveTemplate.replaceAction",
      )}
      loading={vm.isSaving}
      onPress={vm.onSave}
      size={compact ? "cta" : "footer"}
      strong
      testID={ids.confirm}
    />
  );

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={save}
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
      title={t("routines.saveTemplate.title")}
      visible
      wideHeight={DIALOG_HEIGHT}
      wideMaxWidth={DIALOG_WIDTH}
    >
      {compact ? (
        <View style={styles.stack}>
          {form()}
          {included()}
        </View>
      ) : (
        <View style={styles.columns}>
          <ScrollView
            contentContainerStyle={styles.left}
            showsVerticalScrollIndicator={false}
            style={styles.leftScroll}
          >
            {form()}
          </ScrollView>
          <Divider vertical />
          <ScrollView
            contentContainerStyle={styles.right}
            showsVerticalScrollIndicator={false}
            style={styles.rightScroll}
          >
            {included()}
          </ScrollView>
        </View>
      )}
    </BottomSheet>
  );
}

export default Wide;
