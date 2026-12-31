import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  FormColumns,
  ReadOnlyNotice,
  Text,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useTranslation } from "@presentation/i18n";
import OwnerChips from "@screens/Routine/components/OwnerChips";
import routineTestIds from "@screens/Routine/testIds";

import RoomDeleteConfirm from "../components/RoomDeleteConfirm";
import RoomForm from "../components/RoomForm";
import RoomList from "../components/RoomList";
import { RoomsVM } from "../hooks";

const ids = routineTestIds.rooms;
// The columns of the artboard "Web · Cômodos": `1.3fr 1fr`.
const LEFT_FLEX = 1.3;
const RIGHT_FLEX = 1;

// Spec 185 FR 3-4: the Rooms dialog. Web and tablet: the list on the left and the new/edit form on the right; the phone is a
// sheet with the list and a nested sheet for the form.
function Wide({ vm }: AdaptiveViewProps<RoomsVM>) {
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  const form = (
    <RoomForm
      busy={vm.busy}
      editing={vm.editingId !== null}
      error={vm.formError}
      form={vm.form}
      limitReached={vm.limitReached}
      nameError={vm.nameError}
      onCancel={vm.onFormClose}
      onColorChange={vm.onColorChange}
      onIconChange={vm.onIconChange}
      onNameChange={vm.onNameChange}
      onSubmit={vm.onSubmit}
    />
  );
  const confirm = vm.deleting ? (
    <RoomDeleteConfirm
      body={vm.deleting.body}
      loading={vm.busy}
      onCancel={vm.onDeleteCancel}
      onConfirm={vm.onDeleteConfirm}
      title={vm.deleting.title}
    />
  ) : null;
  const list = renderList();

  function renderList() {
    if (vm.isLoading) {
      return <Skeleton.ListItem />;
    }

    if (vm.isLoadingFailed) {
      return (
        <Text.Caption
          testID={ids.formError}
          tone="expense"
          value={t("routines.rooms.error")}
        />
      );
    }

    if (vm.rooms.length === 0) {
      return <Text.Body testID={ids.empty} value={t("routines.rooms.empty")} />;
    }

    return (
      <RoomList
        compact={compact}
        onDelete={vm.onDeleteRequest}
        onEdit={vm.onEdit}
        onReorder={vm.onReorder}
        readOnly={vm.readOnly}
        rooms={vm.rooms}
      />
    );
  }

  function renderBody() {
    const chips = vm.showOwnerPicker ? (
      <OwnerChips
        chips={vm.ownerOptions.map((owner) => ({
          label: owner.label,
          testID: ids.owner(owner.id),
          value: owner.id,
        }))}
        onChange={vm.onOwnerChange}
        small={compact}
        testID={ids.ownerChips}
        value={vm.ownerId}
      />
    ) : null;
    const notice = vm.readOnly ? (
      <ReadOnlyNotice message={t("routines.rooms.readOnly")} />
    ) : null;

    if (compact) {
      return (
        <View style={{ gap: 14 }}>
          {chips}
          {notice}
          {confirm}
          {list}
          {vm.readOnly ? null : (
            <Button.Primary
              fullWidth
              label={t("routines.rooms.newTitle")}
              onPress={vm.onNew}
              size="cta"
              strong
              testID={ids.new}
            />
          )}
        </View>
      );
    }

    return (
      <View style={{ gap: 22 }}>
        {chips}
        {notice}
        <FormColumns
          left={list}
          leftFlex={LEFT_FLEX}
          plain
          right={
            vm.readOnly ? null : (
              <View style={{ gap: 16 }}>
                {form}
                {confirm}
              </View>
            )
          }
          rightFlex={RIGHT_FLEX}
        />
      </View>
    );
  }

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        frame="rooms"
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        subtitle={t("routines.rooms.subtitle")}
        testID={ids.screen}
        title={t("routines.rooms.title", { owner: vm.ownerName })}
        visible
      >
        {renderBody()}
      </BottomSheet>
      {compact && vm.formOpen ? (
        <BottomSheet
          closeLabel={t("common.actions.close")}
          frame="rooms"
          onClose={vm.onFormClose}
          presentation="inline"
          size="form"
          title={t(
            vm.editingId
              ? "routines.rooms.editTitle"
              : "routines.rooms.newTitle",
          )}
          visible
        >
          {form}
        </BottomSheet>
      ) : null}
    </>
  );
}

export default Wide;
