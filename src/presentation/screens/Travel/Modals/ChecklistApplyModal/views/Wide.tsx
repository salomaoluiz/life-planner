import { View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  Checkbox,
  FormColumns,
  Text,
  Toast,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import {
  PRESET_PREFIX,
  TEMPLATE_PREFIX,
} from "@screens/Travel/models/checklistModel";
import travelTestIds from "@screens/Travel/testIds";

import { ChecklistApplyVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.checklistApply;

// Spec 155 section 8 ("Web · Começar com um modelo"): the app presets (the suggested one first and selected) and the
// user's templates | what will be created, with the dates and what is skipped.
function Wide({ vm }: AdaptiveViewProps<ChecklistApplyVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  function renderLeft() {
    return (
      <View style={styles.pane}>
        <Text.Overline value={t("travel.checklistApply.fromApp")} />
        {vm.presets.map((preset) => (
          <View key={preset.key} style={styles.row}>
            <View style={styles.rowBody}>
              <Checkbox
                checked={vm.isSelected(`${PRESET_PREFIX}${preset.key}`)}
                label={`${preset.name} (${preset.items.length})`}
                onChange={() => vm.onToggle(`${PRESET_PREFIX}${preset.key}`)}
                testID={ids.preset(preset.key)}
              />
            </View>
            {vm.suggested === preset.key ? (
              <Badge
                label={t(
                  preset.key === "INTERNATIONAL"
                    ? "travel.checklistApply.suggestedAbroad"
                    : "travel.checklistApply.suggestedDomestic",
                )}
                tone="accent"
              />
            ) : null}
          </View>
        ))}
        <Text.Overline value={t("travel.checklistApply.mine")} />
        {vm.mine.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.checklistApply.noTemplates")}
          />
        ) : (
          vm.mine.map((template, index) => (
            <Checkbox
              checked={vm.isSelected(`${TEMPLATE_PREFIX}${template.id}`)}
              key={template.id}
              label={`${template.name} (${template.itemCount})`}
              onChange={() => vm.onToggle(`${TEMPLATE_PREFIX}${template.id}`)}
              testID={ids.template(index)}
            />
          ))
        )}
      </View>
    );
  }

  function renderRight() {
    return (
      <View style={styles.pane}>
        <Text.BodyStrong
          value={t("travel.checklistApply.willCreate", {
            count: vm.preview.created,
          })}
        />
        {vm.preview.rows.map((row, index) => (
          <Text.Body
            key={`${row.title}-${index}`}
            value={row.date ? `${row.title} · ${row.date}` : row.title}
          />
        ))}
        {vm.preview.more > 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.checklistApply.more", { count: vm.preview.more })}
          />
        ) : null}
        <Text.Caption
          tone="secondary"
          value={t("travel.checklistApply.perTravelerHint", {
            count: vm.travelerCount,
          })}
        />
        {vm.preview.skipped > 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.checklistApply.skipped", {
              count: vm.preview.skipped,
            })}
          />
        ) : null}
        {vm.failureKey ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.failureKey)}
          />
        ) : null}
      </View>
    );
  }

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <Button.Primary
            disabled={
              vm.isLoading || vm.selectedCount === 0 || vm.preview.created === 0
            }
            fullWidth
            label={t("travel.checklistApply.confirm", {
              count: vm.preview.created,
            })}
            loading={vm.isApplying}
            onPress={vm.onApply}
            size="lg"
            testID={ids.confirm}
          />
        }
        footerSecondary={
          vm.canStartEmpty ? (
            <Button.Secondary
              fullWidth
              label={t("travel.checklistApply.startEmpty")}
              onPress={vm.onClose}
              size="lg"
              testID={ids.empty}
            />
          ) : undefined
        }
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        subtitle={t("travel.checklistApply.subtitle")}
        testID={ids.sheet}
        title={t("travel.checklistApply.title")}
        visible
      >
        {vm.isLoading ? (
          <Skeleton.Card />
        ) : (
          <FormColumns left={renderLeft()} right={renderRight()} />
        )}
      </BottomSheet>
      {vm.result ? (
        <Toast
          message={t("travel.checklistApply.done", {
            created: vm.result.created,
            skipped: vm.result.skipped,
          })}
          onHide={vm.onClose}
          visible
        />
      ) : null}
    </>
  );
}

export default Wide;
