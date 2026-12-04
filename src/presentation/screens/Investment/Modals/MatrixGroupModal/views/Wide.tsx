import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Checkbox,
  FormColumns,
  IconButton,
  NumberStepper,
  SegmentedControl,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { useTranslation } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { MATRIX_CLASSES } from "@screens/Investment/Matrix/models/matrixModel";
import matrixTestIds from "@screens/Investment/Matrix/testIds";

import {
  ALL_VALUE,
  GROUP_NAME_MAX,
  MatrixGroupModalVM,
  QUESTION_MAX,
  QUESTIONS_MAX,
} from "../hooks";

// "Edit group": two columns on web and tablet (group data left, questions right), one on the phone.
function Wide({ vm }: AdaptiveViewProps<MatrixGroupModalVM>) {
  const { t } = useTranslation();
  const { colors, spacing } = useKitTheme();
  const styles = StyleSheet.create({
    body: { gap: spacing.md },
    classes: { gap: spacing.xs },
    question: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.xs,
    },
    questionActions: { flexDirection: "row", gap: spacing.xxs },
    questionField: { flex: 1, minWidth: 0 },
    tile: { flexBasis: "47%", flexGrow: 1 },
    tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  });
  const classOptions = [
    { label: t("investment.matrix.allClasses"), value: ALL_VALUE },
    ...MATRIX_CLASSES.map((assetClass: InvestmentAssetClass) => ({
      label: t(`investment.classGroup.${assetClass}` as TranslationKeys),
      value: assetClass as string,
    })),
  ];
  const selected = vm.allSelected ? [ALL_VALUE, ...vm.classes] : vm.classes;
  const title = vm.isEdit
    ? t("investment.matrix.group.edit")
    : t("investment.matrix.newGroup");

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.ListItem />;
    }

    return (
      <FormColumns
        left={
          <View style={styles.body}>
            <TextField
              counter={`${vm.name.length}/${GROUP_NAME_MAX}`}
              error={
                vm.nameInvalid
                  ? t("investment.matrix.errors.nameLong")
                  : undefined
              }
              label={t("investment.matrix.group.name")}
              maxLength={GROUP_NAME_MAX + 20}
              onChangeText={vm.onNameChange}
              testID={matrixTestIds.groupModal.name}
              value={vm.name}
            />
            <View style={styles.classes}>
              <Text.BodyStrong value={t("investment.matrix.group.classes")} />
              <View style={styles.tiles}>
                {classOptions.map((option) => (
                  <View key={option.value} style={styles.tile}>
                    <Checkbox
                      checked={selected.includes(option.value)}
                      label={option.label}
                      onChange={() => vm.onClassToggle(option.value)}
                      testID={`${matrixTestIds.groupModal.classChip}-${option.value}`}
                    />
                  </View>
                ))}
              </View>
            </View>
            <Checkbox
              checked={vm.markDefault}
              label={t("investment.matrix.group.default")}
              onChange={vm.onDefaultChange}
              testID={matrixTestIds.groupModal.default}
            />
            {vm.markDefault && vm.existingCount > 0 ? (
              <Checkbox
                checked={vm.applyExisting}
                label={t("investment.matrix.group.applyExisting", {
                  count: vm.existingCount,
                })}
                onChange={vm.onApplyExistingChange}
                testID={matrixTestIds.groupModal.applyExisting}
              />
            ) : null}
            <SegmentedControl
              accessibilityLabel={t("investment.matrix.group.kindLabel")}
              onChange={vm.onKindChange}
              options={[
                {
                  label: t("investment.matrix.group.kind.weighted"),
                  value: "WEIGHTED",
                },
                {
                  label: t("investment.matrix.group.kind.eliminatory"),
                  tone: "expense",
                  value: "ELIMINATORY",
                },
              ]}
              testID={matrixTestIds.groupModal.kind}
              value={vm.kind}
            />
            {vm.kind === "ELIMINATORY" ? (
              <Text.Caption
                tone="secondary"
                value={t("investment.matrix.group.eliminatoryHelp")}
              />
            ) : (
              <NumberStepper
                accessibilityLabel={t("investment.matrix.group.weightLabel")}
                decreaseLabel={t("investment.matrix.group.weightDown")}
                increaseLabel={t("investment.matrix.group.weightUp")}
                max={10}
                min={1}
                onChange={vm.onWeightChange}
                testID={matrixTestIds.groupModal.weight}
                value={vm.weight}
              />
            )}
            {vm.removesFromAssets > 0 ? (
              <Text.Caption
                tone="expense"
                value={t("investment.matrix.group.removesFrom", {
                  count: vm.removesFromAssets,
                })}
              />
            ) : null}
          </View>
        }
        leftFlex={2}
        right={
          <View style={styles.body}>
            <Text.BodyStrong
              value={t("investment.matrix.group.questions", {
                count: vm.questions.length,
              })}
            />
            {vm.questions.map((question, index) => (
              <View key={question.key} style={styles.question}>
                <View style={styles.questionField}>
                  <TextField
                    counter={`${question.text.length}/${QUESTION_MAX}`}
                    label={t("investment.matrix.group.questionLabel", {
                      index: index + 1,
                    })}
                    maxLength={QUESTION_MAX}
                    minLines={2}
                    multiline
                    onChangeText={(text) =>
                      vm.onQuestionChange(question.key, text)
                    }
                    testID={matrixTestIds.groupModal.question(index)}
                    value={question.text}
                  />
                </View>
                <View style={styles.questionActions}>
                  <IconButton
                    accessibilityLabel={t("investment.matrix.moveUp")}
                    name="arrow-up"
                    onPress={() => vm.onMoveQuestion(question.key, -1)}
                  />
                  <IconButton
                    accessibilityLabel={t("investment.matrix.moveDown")}
                    name="arrow-down"
                    onPress={() => vm.onMoveQuestion(question.key, 1)}
                  />
                  <IconButton
                    accessibilityLabel={t(
                      "investment.matrix.group.removeQuestion",
                    )}
                    color={colors.expense}
                    name="trash-can-outline"
                    onPress={() => vm.onRemoveQuestion(question.key)}
                  />
                </View>
              </View>
            ))}
            <Button.Secondary
              disabled={vm.questions.length >= QUESTIONS_MAX}
              icon="plus"
              label={t("investment.matrix.group.addQuestion")}
              onPress={vm.onAddQuestion}
              testID={matrixTestIds.groupModal.addQuestion}
            />
            {vm.failure ? (
              <Text.Body
                tone="expense"
                value={t(vm.failure.key, vm.failure.params)}
              />
            ) : null}
          </View>
        }
        rightFlex={3}
        testID={matrixTestIds.groupModal.root}
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("investment.reviews.modal.cancel")}
      footer={
        <Button.Primary
          disabled={!vm.canSave}
          label={t("investment.matrix.group.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          testID={matrixTestIds.groupModal.save}
        />
      }
      footerStart={
        <Text.Caption
          tone="secondary"
          value={t("investment.matrix.group.snapshotNote")}
        />
      }
      onClose={vm.onClose}
      paneScroll
      presentation="inline"
      size="fluid"
      title={title}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
