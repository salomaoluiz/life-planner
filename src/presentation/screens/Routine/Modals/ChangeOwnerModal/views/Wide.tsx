import { View } from "react-native";

import {
  AdaptiveViewProps,
  Avatar,
  BottomSheet,
  Button,
  ChoiceTile,
  DashedNote,
  FormColumns,
  InfoPanel,
  Text,
  TextField,
  useDensity,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { ChangeOwnerVM } from "../hooks";

const ids = routineTestIds.changeOwner;
const AVATAR = 32;

// "Web · Mudar de quem é essa vez" (880 wide, two columns) and the same content as a stacked sheet on the phone.
function Wide({ vm }: AdaptiveViewProps<ChangeOwnerVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const compact = useDensity().density === "compact";

  const left = (
    <View style={{ gap: 10 }}>
      <Text.Caption
        size={13}
        tone="secondary"
        value={t("routines.swap.change.keeps")}
        weight="800"
      />
      {vm.members.map((member) => (
        <ChoiceTile
          key={member.userId}
          leading={
            <Avatar
              diameter={AVATAR}
              name={member.name}
              photoUrl={member.photoUrl}
            />
          }
          onPress={() => vm.onPick(member.userId)}
          selected={member.selected}
          subtitle={member.load ?? member.sub}
          testID={ids.member(member.userId)}
          title={member.name}
          trailingTag={
            member.isCurrent ? t("routines.swap.change.now") : undefined
          }
          variant="member"
        />
      ))}
      <TextField
        counter={vm.counter}
        label={t("routines.swap.change.reason")}
        maxLength={200}
        onChangeText={vm.onReasonChange}
        testID={ids.reason}
        value={vm.reason}
      />
    </View>
  );
  const right = (
    <View style={{ gap: spacing.md }}>
      <InfoPanel
        compact={compact}
        lines={vm.lines}
        testID={ids.summary}
        title={t("routines.swap.change.summary")}
      />
      {compact ? null : <DashedNote text={t("routines.swap.change.hint")} />}
      {vm.errorKey ? (
        <Text.Caption
          testID={ids.error}
          tone="expense"
          value={t(vm.errorKey)}
        />
      ) : null}
    </View>
  );

  return (
    <BottomSheet
      closeLabel={t("routines.swap.modal.close")}
      footer={
        <Button.Primary
          disabled={!vm.canSubmit}
          fullWidth={compact}
          label={vm.submitLabel}
          loading={vm.isSaving}
          onPress={vm.onSubmit}
          size={compact ? "sheet" : "dialog"}
          strong
          testID={ids.submit}
        />
      }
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
      title={t("routines.swap.change.title")}
      visible
      wideMaxWidth={880}
    >
      {compact ? (
        <View style={{ gap: spacing.md }}>
          {left}
          {right}
        </View>
      ) : (
        <FormColumns left={left} right={right} />
      )}
    </BottomSheet>
  );
}

export default Wide;
