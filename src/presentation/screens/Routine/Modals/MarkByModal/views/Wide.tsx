import {
  AdaptiveViewProps,
  Avatar,
  BottomSheet,
  Button,
  Icon,
  ListItem,
  MentionInput,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { MarkByVM } from "../hooks";

const ids = routineTestIds.markBy;

function Wide({ vm }: AdaptiveViewProps<MarkByVM>) {
  const { t } = useTranslation();
  const { colors, sizes } = useKitTheme();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t("routines.markBy.submit")}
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
      size="dialog"
      subtitle={vm.subtitle}
      testID={ids.screen}
      title={t("routines.markBy.title")}
      visible
    >
      {vm.isLoading || vm.members.length === 0 ? (
        <Skeleton.ListItem />
      ) : (
        vm.members.map((member, index) => (
          <ListItem
            divider={index < vm.members.length - 1}
            key={member.userId}
            leading={
              <Avatar name={member.name} photoUrl={member.photoUrl} size="sm" />
            }
            onPress={() => vm.onSelect(member.userId)}
            selected={member.userId === vm.selected}
            testID={ids.option(member.userId)}
            title={member.name}
            trailing={
              member.userId === vm.selected ? (
                <Icon color={colors.accent} name="check" size={sizes.iconMd} />
              ) : undefined
            }
          />
        ))
      )}
      {vm.hint ? <Text.Caption tone="secondary" value={vm.hint} /> : null}
      {vm.isLoading || vm.members.length === 0 ? null : (
        <MentionInput
          {...vm.commentField}
          error={vm.commentError ? t(vm.commentError) : undefined}
          testID={ids.comment}
        />
      )}
      {vm.errorKey ? (
        <Text.Caption
          testID={ids.error}
          tone="expense"
          value={t(vm.errorKey)}
        />
      ) : null}
    </BottomSheet>
  );
}

export default Wide;
