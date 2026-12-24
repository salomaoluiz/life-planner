import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Chip,
  ChoiceTile,
  DashedNote,
  FormColumns,
  InfoPanel,
  SegmentedControl,
  Text,
  TextField,
  useDensity,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { SwapRequestVM } from "../hooks";

const ids = routineTestIds.swapModal;

// "Web · Pedir troca" (two columns, 960 wide) and "Celular · Pedir troca (folha)" (one stacked sheet).
function Wide({ vm }: AdaptiveViewProps<SwapRequestVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";

  const kind = (
    <View style={{ gap: spacing.xs }}>
      <Text.Caption
        size={13}
        tone="secondary"
        value={t("routines.swap.modal.kindLabel")}
        weight="800"
      />
      <SegmentedControl
        accessibilityLabel={t("routines.swap.modal.kindA11y")}
        dense
        onChange={vm.onKindChange}
        options={(["PASS", "SWAP"] as const).map((value) => ({
          label: t(`routines.swap.modal.kind.${value}`),
          testID: ids.kind(value),
          value,
        }))}
        value={vm.kind}
      />
      <Text.Caption
        lineHeight={18}
        size={12}
        tone="secondary"
        value={t(`routines.swap.modal.hint.${vm.kind}`)}
        weight="600"
      />
    </View>
  );
  const targets = (
    <View style={{ gap: spacing.xs }}>
      <Text.Caption
        size={13}
        tone="secondary"
        value={t("routines.swap.modal.toWhom")}
        weight="800"
      />
      <View
        style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}
        testID={ids.targets}
      >
        {vm.targets.map((target) => (
          <Chip
            avatarName={target.label}
            disabled={target.disabled}
            key={target.id}
            label={target.label}
            onPress={() => vm.onTargetPick(target.id)}
            photoUrl={"photoUrl" in target ? target.photoUrl : undefined}
            selected={vm.targetId === target.id}
            testID={ids.target(target.id)}
            variant="person"
          />
        ))}
      </View>
      <Text.Caption
        lineHeight={18}
        size={12}
        tone="secondary"
        value={vm.targetHint}
        weight="600"
      />
    </View>
  );
  const note = (
    <TextField
      counter={vm.counter}
      helper={compact ? undefined : t("routines.swap.modal.noteHelper")}
      label={t("routines.swap.modal.note")}
      maxLength={200}
      minLines={3}
      multiline={!compact}
      onChangeText={vm.onMessageChange}
      testID={ids.note}
      value={vm.message}
    />
  );
  const options = vm.showOptions ? (
    <View style={{ gap: spacing.xs }}>
      <Text.Caption
        size={13}
        tone="secondary"
        value={vm.pickLabel}
        weight="800"
      />
      {compact ? null : (
        <Text.Caption
          size={12}
          tone="secondary"
          value={vm.pickHint}
          weight="600"
        />
      )}
      <View style={{ gap: 6 }} testID={ids.options}>
        {vm.optionsLoading ? <Text.Caption tone="secondary" value="…" /> : null}
        {vm.optionsError ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t("routines.swap.modal.pickError")}
          />
        ) : null}
        {vm.optionRows.map((item) => (
          <ChoiceTile
            key={item.key}
            onPress={() => vm.onOptionPick(item.row)}
            selected={item.selected}
            subtitle={item.subtitle}
            testID={ids.option(item.row.taskId, item.row.dueDate)}
            title={item.row.taskName}
            trailing={compact ? undefined : item.trailing}
          />
        ))}
        {!vm.optionsLoading &&
        !vm.optionsError &&
        vm.optionRows.length === 0 ? (
          <Text.Caption
            testID={ids.empty}
            tone="secondary"
            value={vm.pickEmpty}
          />
        ) : null}
      </View>
    </View>
  ) : null;
  const summary = (
    <InfoPanel
      compact={compact}
      lines={vm.summaryLines}
      note={vm.expires}
      testID={ids.summary}
      title={compact ? vm.summaryTitle : t("routines.swap.modal.summary")}
    />
  );
  const hint = compact ? null : (
    <DashedNote text={t("routines.swap.modal.cancelHint")} />
  );
  const error = vm.errorKey ? (
    <Text.Caption testID={ids.error} tone="expense" value={t(vm.errorKey)} />
  ) : null;
  const left = (
    <View style={{ gap: 22 }}>
      {kind}
      {targets}
      {note}
    </View>
  );
  const right = (
    <View style={{ gap: 18 }}>
      {options}
      {summary}
      {hint}
      {error}
    </View>
  );
  const send = (
    <Button.Primary
      disabled={!vm.canSend}
      fullWidth={compact}
      label={vm.sendLabel}
      loading={vm.isSending}
      onPress={vm.onSend}
      size={compact ? "sheet" : "dialog"}
      strong
      testID={ids.send}
    />
  );

  return (
    <BottomSheet
      closeLabel={t("routines.swap.modal.close")}
      footer={send}
      footerSecondary={
        compact ? undefined : (
          <Button.Outline
            label={t("common.actions.cancel")}
            onPress={vm.onCancel}
            size="dialog"
            strong
            testID={ids.cancel}
          />
        )
      }
      frame="request"
      onClose={vm.onCancel}
      presentation="inline"
      size="form"
      subtitle={vm.subtitle}
      testID={ids.screen}
      title={vm.title}
      visible
      wideMaxWidth={960}
    >
      {compact ? (
        <View style={{ gap: spacing.md }}>
          {kind}
          {targets}
          {options}
          {note}
          {summary}
          {error}
        </View>
      ) : (
        <FormColumns left={left} right={right} />
      )}
    </BottomSheet>
  );
}

export default Wide;
