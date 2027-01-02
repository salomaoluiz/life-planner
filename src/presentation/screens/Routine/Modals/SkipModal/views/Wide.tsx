import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  ChipGroup,
  FormColumns,
  IconTile,
  MentionInput,
  Text,
  TextField,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { SkipVM } from "../hooks";

const ids = routineTestIds.skip;

function Wide({ vm }: AdaptiveViewProps<SkipVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";
  const column = { gap: spacing.md };

  const task = (
    <View
      style={{ alignItems: "center", flexDirection: "row", gap: spacing.sm }}
    >
      {vm.routine ? (
        <IconTile
          color={vm.routine.tile}
          name={vm.routine.icon}
          size={compact ? "md" : "lg"}
        />
      ) : null}
      <View style={{ flex: 1, gap: spacing.xxs, minWidth: 0 }}>
        <Text.BodyStrong numberOfLines={2} value={vm.name} />
        <Text.Caption tone="secondary" value={vm.routine?.line ?? ""} />
      </View>
    </View>
  );
  const occurrence = (
    <Card padding="md" variant="raised">
      <View style={{ gap: spacing.xs }}>
        <Text.Body value={vm.occurrenceLine} />
        {vm.assigneesLine ? <Text.Body value={vm.assigneesLine} /> : null}
        {vm.frequencyLine ? <Text.Body value={vm.frequencyLine} /> : null}
      </View>
    </Card>
  );
  const hint = (
    <Text.Caption tone="secondary" value={t("routines.skip.hint")} />
  );
  const reasons = (
    <View style={column}>
      <View testID={ids.chips}>
        <ChipGroup
          label={t("routines.skip.reason")}
          mode="multiple"
          onChange={vm.onReasonChange}
          options={vm.reasons.map((reason) => ({
            label: reason.label,
            testID: ids.chip(reason.key),
            value: reason.key,
          }))}
          value={vm.reasonKey ? [vm.reasonKey] : []}
        />
      </View>
      <TextField
        label={t("routines.skip.write")}
        maxLength={200}
        minLines={compact ? 2 : 3}
        multiline
        onChangeText={vm.onTextChange}
        testID={ids.text}
        value={vm.text}
      />
      <Text.Caption
        align="right"
        testID={ids.counter}
        tone="secondary"
        value={vm.counter}
      />
    </View>
  );
  // Spec 190 FR 10 (artboard "Pular com comentário"): "Comment (optional)" under the reason, the last field of the phone sheet.
  const comment = (
    <MentionInput
      {...vm.commentField}
      error={vm.commentError ? t(vm.commentError) : undefined}
      testID={ids.comment}
    />
  );
  const reasonsAndComment = (
    <View style={column}>
      {reasons}
      {comment}
    </View>
  );
  // Left: the task, the occurrence box and the hint. Right: the reason. On the phone one stacked column.
  const left = (
    <View style={column}>
      {task}
      {occurrence}
      {hint}
      <Text.Caption tone="secondary" value={t("routines.skip.undoHint")} />
    </View>
  );
  const stacked = (
    <View style={column}>
      {task}
      {reasons}
      {hint}
      {comment}
    </View>
  );

  function renderBody() {
    if (vm.isLoading || vm.name === "") {
      return <Skeleton.Card />;
    }

    return (
      <View style={column}>
        {compact ? (
          stacked
        ) : (
          <FormColumns left={left} right={reasonsAndComment} />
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

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t("routines.skip.submit")}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size="lg"
          testID={ids.submit}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("common.actions.cancel")}
          onPress={vm.onCancel}
          size="lg"
          testID={ids.cancel}
        />
      }
      onClose={vm.onCancel}
      presentation="inline"
      size="form"
      testID={ids.screen}
      title={t("routines.skip.title")}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
