import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  ChoiceTileGroup,
  Text,
} from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { MoveToFamilyVM } from "../hooks";

const ids = routineTestIds.move;

function Wide({ vm }: AdaptiveViewProps<MoveToFamilyVM>) {
  const { t } = useTranslation();

  return (
    <BottomSheet
      closeLabel={t("common.actions.close")}
      footer={
        <Button.Primary
          fullWidth
          label={t("routines.move.confirm")}
          loading={vm.isSaving}
          onPress={vm.onConfirm}
          size="lg"
          testID={ids.confirm}
        />
      }
      footerSecondary={
        <Button.Secondary
          fullWidth
          label={t("common.actions.cancel")}
          onPress={vm.onClose}
          size="lg"
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="dialog"
      subtitle={vm.routineName}
      title={t("routines.move.title")}
      visible
    >
      <ChoiceTileGroup
        label={t("routines.move.pick")}
        onChange={vm.onFamilyChange}
        options={vm.families.map((family) => ({
          icon: "account-group-outline",
          label: family.name,
          testID: ids.family(family.id),
          value: family.id,
        }))}
        testID={ids.sheet}
        value={vm.selected}
      />
      {vm.hasStockLinks ? (
        <Text.Caption
          size={12}
          testID={ids.stockNote}
          tone="secondary"
          value={t("routines.move.stockNote")}
          weight="600"
        />
      ) : null}
      {vm.commentCount > 0 ? (
        <Text.Caption
          size={12}
          testID={ids.commentsVisible}
          tone="secondary"
          value={t("routines.move.commentsVisible", { n: vm.commentCount })}
          weight="600"
        />
      ) : null}
      {vm.errorKey ? (
        <Text.Caption tone="expense" value={t(vm.errorKey, vm.errorParams)} />
      ) : null}
    </BottomSheet>
  );
}

export default Wide;
