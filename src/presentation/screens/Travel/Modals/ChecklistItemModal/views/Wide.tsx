import { View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Checkbox,
  ChipGroup,
  ConfirmDialog,
  ErrorState,
  FormColumns,
  SegmentedControl,
  Text,
  TextField,
  useDensity,
} from "@components";
import Skeleton from "@components/Skeleton";
import {
  CHECKLIST_GROUPS,
  ChecklistState,
} from "@domain/entities/travel/TripChecklistEntities";
import { CHECKLIST_GROUP_META } from "@presentation/constants/checklistColors";
import { useTranslation } from "@presentation/i18n";
import travelTestIds from "@screens/Travel/testIds";

import { ChecklistItemVM } from "../hooks";
import useStyles from "../styles";

const ids = travelTestIds.checklistForm;

// Spec 155 FR 19 ("Web · Novo item", "Celular · Novo item"): title, group, note | deadline, responsible and "one for
// each traveler"; the note hides behind "+ Note" on the phone.
function Wide({ vm }: AdaptiveViewProps<ChecklistItemVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const compact = useDensity().density === "compact";

  function renderLeft() {
    return (
      <View style={styles.pane}>
        <TextField
          autoFocus
          error={
            vm.titleError ? t("travel.checklistForm.titleRequired") : undefined
          }
          label={t("travel.checklistForm.name")}
          maxLength={120}
          onChangeText={vm.onTitleChange}
          testID={ids.title}
          value={vm.title}
        />
        <ChipGroup
          label={t("travel.checklistForm.group")}
          mode="single"
          onChange={vm.onGroupChange}
          options={CHECKLIST_GROUPS.map((group) => ({
            colorDot: CHECKLIST_GROUP_META[group].color,
            label: t(`travel.checklist.group.${group}` as const),
            testID: ids.group(group),
            value: group,
          }))}
          value={vm.group}
        />
        {vm.showNotes || !compact ? (
          <TextField
            counter={`${vm.notes.length}/${vm.maxNotes}`}
            label={t("travel.checklistForm.notes")}
            maxLength={vm.maxNotes}
            multiline
            onChangeText={vm.onNotesChange}
            testID={ids.notes}
            value={vm.notes}
          />
        ) : (
          <Button.Ghost
            inline
            label={`+ ${t("travel.checklistForm.addNote")}`}
            onPress={vm.onShowNotes}
          />
        )}
      </View>
    );
  }

  function renderRight() {
    const state = vm.dueLine?.state;
    const dueHint =
      vm.dueLine && state !== ChecklistState.NO_DEADLINE
        ? `${t("travel.checklistForm.until", { date: vm.dueLine.date })}`
        : undefined;

    return (
      <View style={styles.pane}>
        <SegmentedControl
          accessibilityLabel={t("travel.checklistForm.deadline")}
          onChange={vm.onDeadlineChange}
          options={[
            { label: t("travel.checklistForm.deadlineDays"), value: "days" },
            { label: t("travel.checklistForm.deadlineNone"), value: "none" },
          ]}
          testID="travel.checklistForm.deadline"
          value={vm.deadline}
        />
        {vm.deadline === "days" ? (
          <View style={styles.deadline}>
            <View style={styles.number}>
              <TextField
                error={
                  vm.daysError
                    ? t("travel.checklistForm.titleRequired")
                    : undefined
                }
                helper={dueHint}
                keyboardType="number-pad"
                label={t("travel.checklistForm.deadlineDays")}
                maxLength={3}
                onChangeText={vm.onDaysChange}
                testID={ids.daysBefore}
                value={vm.days}
              />
            </View>
          </View>
        ) : null}
        {vm.deadline === "days" ? (
          <Text.Caption
            tone="secondary"
            value={t("travel.checklistForm.follows")}
          />
        ) : null}
        {vm.perTraveler ? null : (
          <ChipGroup
            label={t("travel.checklistForm.responsible")}
            mode="single"
            onChange={vm.onTravelerChange}
            options={[
              {
                label: t("travel.checklistForm.noOne"),
                testID: ids.traveler("none"),
                value: "none",
              },
              ...vm.travelers.map((traveler, index) => ({
                label:
                  traveler.kind === "GUEST"
                    ? t("travel.checklistForm.guest", { name: traveler.name })
                    : traveler.name,
                testID: ids.traveler(index),
                value: traveler.id,
              })),
            ]}
            value={vm.travelerId ?? "none"}
          />
        )}
        {vm.isEditing ? null : (
          <Checkbox
            checked={vm.perTraveler}
            label={t("travel.checklistForm.perTraveler", {
              count: vm.travelers.length,
            })}
            onChange={vm.onPerTravelerChange}
            testID={ids.perTraveler}
          />
        )}
      </View>
    );
  }

  function renderBody() {
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("travel.checklist.error")}
          onRetry={vm.onClose}
          retryLabel={t("common.actions.close")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.Card />;
    }

    return (
      <View style={styles.column}>
        <FormColumns left={renderLeft()} right={renderRight()} />
        {vm.failureKey ? (
          <Text.Caption
            testID={ids.error}
            tone="expense"
            value={t(vm.failureKey)}
          />
        ) : null}
        {vm.isEditing ? (
          <Button.Ghost
            inline
            label={t("travel.checklistForm.delete")}
            onPress={vm.onDeleteRequest}
            testID={ids.delete}
            tone="expense"
          />
        ) : null}
      </View>
    );
  }

  return (
    <>
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <Button.Primary
            disabled={vm.isLoading}
            fullWidth
            label={t("travel.checklistForm.save")}
            loading={vm.isSaving}
            onPress={vm.onSave}
            size="lg"
            testID={ids.save}
          />
        }
        footerSecondary={
          <Button.Secondary
            fullWidth
            label={t("travel.checklistForm.cancel")}
            onPress={vm.onClose}
            size="lg"
          />
        }
        onClose={vm.onClose}
        presentation="inline"
        size="form"
        subtitle={vm.tripName}
        testID={ids.sheet}
        title={t(
          vm.isEditing
            ? "travel.checklistForm.titleEdit"
            : "travel.checklistForm.titleNew",
        )}
        visible
      >
        {renderBody()}
      </BottomSheet>
      <ConfirmDialog
        cancelLabel={t("common.actions.cancel")}
        closeLabel={t("common.actions.close")}
        confirmLabel={t("travel.checklistForm.delete")}
        loading={vm.isDeleting}
        message={t("travel.checklistForm.deleteConfirm", {
          title: vm.editing?.title ?? "",
        })}
        onCancel={vm.onDeleteCancel}
        onConfirm={vm.onDeleteConfirm}
        testID={ids.deleteConfirm}
        title={t("travel.checklistForm.delete")}
        visible={vm.confirmDelete}
      />
    </>
  );
}

export default Wide;
