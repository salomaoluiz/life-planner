import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  CheckRow,
  ChipGroup,
  FormColumns,
  Text,
  TextField,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { SkipAllVM } from "../hooks";

const ids = routineTestIds.skipAll;

// "Web · Pular todas desta tarefa" (880 wide, two columns) and the same content as a stacked sheet on the phone.
function Wide({ vm }: AdaptiveViewProps<SkipAllVM>) {
  const { t } = useTranslation();
  const { colors, spacing } = useKitTheme();
  const compact = useDensity().density === "compact";

  const left = (
    <View style={{ gap: compact ? 10 : 12 }}>
      <Text.Caption
        color={colors.textSecondary}
        size={compact ? 12 : 13}
        value={vm.dateLabel.toUpperCase()}
        weight="800"
      />
      {vm.rows.map((row) => (
        <CheckRow
          checked={row.checked}
          compact={compact}
          key={row.dueDate}
          onChange={() => vm.onToggle(row.dueDate)}
          sub={row.state}
          testID={ids.date(row.dueDate)}
          title={row.date}
        />
      ))}
      <Text.Caption
        color={colors.textSecondary}
        lineHeight={20}
        size={13}
        value={t("routines.skipAll.windowHint")}
        weight="600"
      />
    </View>
  );
  const right = (
    <View style={{ gap: compact ? 10 : 12 }}>
      <Text.Caption
        color={colors.textSecondary}
        size={compact ? 12 : 13}
        value={t("routines.skipAll.reasonLabel").toUpperCase()}
        weight="800"
      />
      <View testID={ids.reason}>
        <ChipGroup
          layout="wrap"
          mode="multiple"
          onChange={vm.onReasonChange}
          options={vm.reasons.map((reason) => ({
            label: reason.label,
            testID: ids.reasonChip(reason.key),
            value: reason.key,
          }))}
          value={vm.reasonKey ? [vm.reasonKey] : []}
        />
      </View>
      <TextField
        label={t("routines.skipAll.noteLabel")}
        maxLength={200}
        minLines={compact ? 2 : 3}
        multiline
        onChangeText={vm.onTextChange}
        placeholder={t("routines.skipAll.notePlaceholder")}
        testID={ids.note}
        value={vm.text}
      />
      {vm.errorKey ? (
        <Text.Caption
          testID={ids.error}
          tone="expense"
          value={t(vm.errorKey)}
        />
      ) : null}
    </View>
  );

  function renderBody() {
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    return compact ? (
      <View style={{ gap: spacing.md }}>
        {left}
        {right}
      </View>
    ) : (
      <FormColumns left={left} right={right} />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("routines.skipAll.close")}
      footer={
        <Button.Primary
          disabled={!vm.canSubmit}
          fullWidth={compact}
          label={vm.submitLabel}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size={compact ? "sheet" : "dialog"}
          strong
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Outline
          fullWidth={compact}
          label={t("routines.skipAll.cancel")}
          onPress={vm.onCancel}
          size={compact ? "sheet" : "dialog"}
          strong
          testID={ids.cancel}
        />
      }
      frame="request"
      onClose={vm.onCancel}
      presentation="inline"
      size="form"
      subtitle={t("routines.skipAll.body")}
      testID={ids.modal}
      title={vm.title}
      visible
      wideMaxWidth={880}
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
