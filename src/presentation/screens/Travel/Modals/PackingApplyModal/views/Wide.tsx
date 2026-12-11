import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  Checkbox,
  ChipGroup,
  FormColumns,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import {
  PRESET_PREFIX,
  TEMPLATE_PREFIX,
} from "@screens/Travel/models/packingModel";
import travelTestIds from "@screens/Travel/testIds";

import { PackingApplyVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.packingApply;

// Spec 156 section 8 ("Web · Aplicar mala padrão"): the preset and the user's templates, "For whom" | what will be
// created by category, what is skipped.
function Wide({ vm }: AdaptiveViewProps<PackingApplyVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();

  function renderLeft() {
    return (
      <View style={styles.pane}>
        <Text.Overline value={t("travel.packingApply.fromApp")} />
        {vm.presets.map((preset) => (
          <Checkbox
            checked={vm.isSelected(`${PRESET_PREFIX}${preset.key}`)}
            key={preset.key}
            label={`${preset.name} (${preset.items.length})`}
            onChange={() => vm.onToggle(`${PRESET_PREFIX}${preset.key}`)}
            testID={ids.preset(preset.key)}
          />
        ))}
        <Text.Overline value={t("travel.packingApply.mine")} />
        {vm.mine.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.packingApply.noTemplates")}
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
        <ChipGroup
          label={t("travel.packingApply.forWhom")}
          mode="single"
          onChange={vm.onTarget}
          options={[
            {
              label: t("travel.packing.person.shared"),
              testID: ids.target("shared"),
              value: "shared",
            },
            ...vm.travelers.map((traveler, index) => ({
              label: traveler.name,
              testID: ids.target(index),
              value: traveler.id,
            })),
          ]}
          value={vm.target ?? "shared"}
        />
        <Text.Caption
          tone="secondary"
          value={t("travel.packingApply.forWhomHint")}
        />
      </View>
    );
  }

  function renderRight() {
    return (
      <View style={styles.pane}>
        <Text.BodyStrong
          value={t("travel.packingApply.willCreate", {
            count: vm.preview.created,
          })}
        />
        {vm.preview.categories.map((category) => (
          <Card key={category.name}>
            <View style={styles.pane}>
              <Text.BodyStrong value={`${category.name} · ${category.count}`} />
              <Text.Caption
                tone="secondary"
                value={`${category.first.join(" · ")}${category.more > 0 ? ` · ${t("travel.packingApply.more", { count: category.more })}` : ""}`}
              />
            </View>
          </Card>
        ))}
        {vm.preview.skipped > 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.packingApply.skipped", {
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
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          disabled={
            vm.isLoading || vm.selectedCount === 0 || vm.preview.created === 0
          }
          fullWidth
          label={t("travel.packingApply.confirm", {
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
            label={t("travel.packingApply.startEmpty")}
            onPress={vm.onClose}
            size="lg"
            testID={ids.empty}
          />
        ) : undefined
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      subtitle={t("travel.packingApply.subtitle")}
      testID={ids.sheet}
      title={t("travel.packingApply.title")}
      visible
    >
      {vm.isLoading ? (
        <Skeleton.Card />
      ) : (
        <FormColumns left={renderLeft()} right={renderRight()} />
      )}
    </BottomSheet>
  );
}

export default Wide;
