import { View } from "react-native";

import {
  AmountInput,
  Card,
  ChipGroup,
  ColorSwatchGroup,
  IconChoiceGroup,
  IconTile,
  SelectField,
  Text,
  TextField,
} from "@components";
import { CATEGORY_COLORS } from "@presentation/constants/categoryColors";
import { iconLabel } from "@presentation/constants/categoryIcons";
import { useTranslation } from "@presentation/i18n";
import {
  formatMoney,
  GOAL_ICONS,
} from "@screens/Financial/Goals/models/goalFormat";
import { translateChoices } from "@screens/Financial/models/ownerOptions";

import { GoalFormVM } from "../hooks";
import { MAX_NAME } from "../models/goalForm";
import useStyles from "../styles";
import testIds from "../testIds";
import SourceFields from "./SourceFields";

interface Props {
  // `compact`: sources are rows that open a small sheet (mobile); otherwise inline blocks.
  compact?: boolean;
  vm: GoalFormVM;
}

// The fields of the form (spec 168 FR 1 and 27): owner, icon and name, target and deadline, the sources, origin
// account and item day, notes, icon and color.
function GoalFields({ compact, vm }: Props) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const state = vm.state;

  if (!state) {
    return null;
  }

  function err(key?: Parameters<typeof t>[0]) {
    return key ? t(key) : undefined;
  }

  return (
    <>
      {vm.ownerChoices.length > 1 ? (
        <ChipGroup
          label={t("financial.goals.form.owner")}
          layout="wrap"
          mode="single"
          onChange={(value) =>
            vm.patch({ originAccountId: "", ownerId: value, sources: [] })
          }
          options={translateChoices(vm.ownerChoices, t)}
          testID={testIds.owner}
          value={state.ownerId}
        />
      ) : null}
      <View style={styles.nameRow}>
        <IconTile
          color={state.tint}
          name={state.icon}
          size="lg"
          tone="accent"
        />
        <View style={styles.field}>
          <TextField
            error={err(vm.errors.name)}
            label={t("financial.goals.form.name")}
            maxLength={MAX_NAME + 1}
            onChangeText={(name) => vm.patch({ name })}
            testID={testIds.name}
            value={state.name}
          />
        </View>
      </View>
      <View style={styles.pair}>
        <View style={styles.field}>
          <AmountInput
            currency="BRL"
            error={err(vm.errors.target)}
            label={t("financial.goals.form.target")}
            onChange={(targetCents) => vm.patch({ targetCents })}
            size="compact"
            testID={testIds.target}
            value={state.targetCents}
          />
        </View>
        <View style={styles.field}>
          <TextField
            autoFocus={vm.autoFocusDeadline}
            error={err(vm.errors.deadline)}
            label={t("financial.goals.form.deadline")}
            onChangeText={(deadlineText) => vm.patch({ deadlineText })}
            placeholder="YYYY-MM"
            testID={testIds.deadline}
            value={state.deadlineText}
          />
        </View>
      </View>
      <View style={styles.sources} testID={testIds.sources}>
        <Text.BodyStrong value={t("financial.goals.form.sources")} />
        {vm.sources.map((source, index) =>
          compact ? (
            <Card
              accessibilityLabel={source.name}
              key={source.key}
              onPress={() => vm.onOpenSheet(source.key)}
              testID={testIds.source(index)}
            >
              <View style={styles.sourceRow}>
                <View style={styles.blockText}>
                  <Text.BodyStrong value={source.name} />
                  {source.overlaps.length > 0 ? (
                    <Text.Caption
                      testID={testIds.overlap}
                      tone="warning"
                      value={t("financial.goals.overlap", {
                        name: source.overlaps[0].name,
                      })}
                    />
                  ) : null}
                </View>
                <Text.Caption
                  tone="secondary"
                  value={`${source.hasMode ? t(source.mode === "SINCE_START" ? "financial.goals.mode.sinceStart" : "financial.goals.mode.whole") : t("financial.goals.detail.source.asset")} ›`}
                />
              </View>
            </Card>
          ) : (
            <Card key={source.key} testID={testIds.source(index)}>
              <View style={styles.block}>
                <View style={styles.blockHeader}>
                  <Text.BodyStrong value={source.name} />
                  {source.balance === undefined ? null : (
                    <Text.Caption
                      tone="secondary"
                      value={t("financial.goals.form.sourceBalance", {
                        amount: formatMoney(source.balance, vm.languageTag),
                      })}
                    />
                  )}
                </View>
                <SourceFields
                  index={index}
                  onCap={vm.onSourceCap}
                  onMode={vm.onSourceMode}
                  onRemove={vm.onRemoveSource}
                  source={source}
                />
              </View>
            </Card>
          ),
        )}
        {vm.errors.sources ? (
          <Text.Caption tone="expense" value={t(vm.errors.sources)} />
        ) : null}
        {vm.candidates.length > 0 && vm.sources.length < vm.maxSources ? (
          <SelectField
            closeLabel={t("common.actions.close")}
            label={t("financial.goals.form.addSource")}
            onChange={vm.onAddSource}
            options={vm.candidates}
            sheetTitle={t("financial.goals.form.pickerTitle")}
            testID={testIds.addSource}
            value={undefined}
          />
        ) : null}
        {vm.candidates.length === 0 && vm.sources.length === 0 ? (
          <Text.Caption
            tone="secondary"
            value={t("financial.goals.form.pickerEmpty")}
          />
        ) : null}
      </View>
      <View style={styles.pair}>
        <View style={styles.field}>
          <SelectField
            closeLabel={t("common.actions.close")}
            label={t("financial.goals.form.origin")}
            onChange={(originAccountId) => vm.patch({ originAccountId })}
            options={[
              { label: t("financial.goals.form.originNone"), value: "" },
              ...vm.accountOptions,
            ]}
            sheetTitle={t("financial.goals.form.origin")}
            testID={testIds.origin}
            value={state.originAccountId}
          />
        </View>
        <View style={styles.fieldNarrow}>
          <TextField
            error={err(vm.errors.day)}
            keyboardType="number-pad"
            label={t("financial.goals.form.itemDay")}
            maxLength={2}
            onChangeText={(itemDayText) => vm.patch({ itemDayText })}
            testID={testIds.itemDay}
            value={state.itemDayText}
          />
        </View>
      </View>
      <TextField
        label={t("financial.goals.form.notes")}
        maxLength={1000}
        multiline
        onChangeText={(notes) => vm.patch({ notes })}
        testID={testIds.notes}
        value={state.notes}
      />
      <IconChoiceGroup
        label={t("financial.goals.form.icon")}
        onChange={(icon) => vm.patch({ icon })}
        options={GOAL_ICONS.map((name) => ({
          label: iconLabel(name),
          value: name,
        }))}
        testID={testIds.icon}
        value={state.icon}
      />
      <ColorSwatchGroup
        label={t("financial.goals.form.icon")}
        onChange={(tint) => vm.patch({ tint })}
        options={CATEGORY_COLORS.map((option) => ({
          label: t(option.labelKey),
          value: option.value,
        }))}
        testID={testIds.tint}
        value={state.tint}
      />
    </>
  );
}

export default GoalFields;
