import { View } from "react-native";

import {
  Avatar,
  Badge,
  Chip,
  ChipGroup,
  FieldShell,
  ReorderList,
  SelectField,
  Text,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { RoutineRotationUnit } from "@domain/entities/routine/RoutineEntities";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

export interface RotationCandidate {
  name: string;
  userId: string;
}

export interface RotationFieldsProps {
  candidates: RotationCandidate[];
  // The phone drags only (no arrows) and has taller rows.
  compact: boolean;
  error: boolean;
  members: RotationMember[];
  onAdd: (userId: string) => void;
  onOrderChange: (ids: string[]) => void;
  onRemove: (userId: string) => void;
  onStartChange: (userId: string) => void;
  onUnitChange: (unit: RoutineRotationUnit) => void;
  startId: string;
  startOptions: { label: string; value: string }[];
  unit: RoutineRotationUnit;
  unitOptions: RoutineRotationUnit[];
}

export interface RotationMember {
  isStart: boolean;
  name: string;
  photoUrl?: string;
  userId: string;
}

const ids = routineTestIds.taskForm.rotation;

// Spec 175 FR 16: the unit chips with their hint, the ordered members (drag or arrows, "Starts" badge, remove), the
// "+ name" chips of the members outside the list, the inline error and "Starts with".
function RotationFields(props: RotationFieldsProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const { members } = props;

  function onOrderChange(next: RotationMember[]) {
    props.onOrderChange(next.map((member) => member.userId));
  }

  return (
    <View style={{ gap: spacing.md }}>
      <FieldShell label={t("routines.tasks.form.rotation.unitLabel")}>
        <View testID={ids.units}>
          <ChipGroup
            mode="single"
            onChange={(value) =>
              props.onUnitChange(value as RoutineRotationUnit)
            }
            options={props.unitOptions.map((unit) => ({
              label: t(`routines.tasks.form.rotation.unit.${unit}`),
              solid: true,
              tall: true,
              testID: ids.unit(unit),
              value: unit,
            }))}
            value={props.unit}
          />
        </View>
        <Text.Caption
          tone="secondary"
          value={t(`routines.tasks.form.rotation.hint.${props.unit}`)}
        />
      </FieldShell>
      <FieldShell
        label={t("routines.tasks.form.rotation.order", {
          count: members.length,
        })}
      >
        <View testID={ids.order}>
          <ReorderList
            compact={props.compact}
            getKey={(member) => member.userId}
            items={members}
            itemTestID={(member) => ids.member(member.userId)}
            labels={{
              down: (member) =>
                t("routines.tasks.form.rotation.moveDown", {
                  name: member.name,
                }),
              drag: t("routines.tasks.form.rotation.dragHint"),
              remove: (member) =>
                t("routines.tasks.form.rotation.remove", { name: member.name }),
              up: (member) =>
                t("routines.tasks.form.rotation.moveUp", { name: member.name }),
            }}
            onChange={onOrderChange}
            onRemove={(member) => props.onRemove(member.userId)}
            renderItem={(member) => (
              <View
                style={{
                  alignItems: "center",
                  flexDirection: "row",
                  gap: spacing.xs,
                }}
              >
                <Avatar
                  name={member.name}
                  photoUrl={member.photoUrl}
                  size="xs"
                />
                <View style={{ flexShrink: 1 }}>
                  <Text.BodyStrong numberOfLines={1} value={member.name} />
                </View>
                {member.isStart ? (
                  <Badge
                    label={t("routines.tasks.form.rotation.starts")}
                    tone="accent"
                  />
                ) : null}
              </View>
            )}
            showArrows={!props.compact}
          />
        </View>
        {props.candidates.length > 0 ? (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: spacing.xs,
              paddingTop: spacing.xs,
            }}
          >
            {props.candidates.map((candidate) => (
              <Chip
                dashed
                key={candidate.userId}
                label={t("routines.tasks.form.rotation.add", {
                  name: candidate.name,
                })}
                onPress={() => props.onAdd(candidate.userId)}
                tall
                testID={ids.add(candidate.userId)}
              />
            ))}
          </View>
        ) : null}
        {props.error ? (
          <Text.Caption
            accessibilityLiveRegion="polite"
            testID={ids.error}
            tone="expense"
            value={t("routines.tasks.form.rotation.tooFew")}
          />
        ) : null}
      </FieldShell>
      {props.startOptions.length > 0 ? (
        <SelectField
          closeLabel={t("common.actions.close")}
          label={t("routines.tasks.form.rotation.startsWith")}
          onChange={props.onStartChange}
          options={props.startOptions}
          sheetTitle={t("routines.tasks.form.rotation.startsWith")}
          testID={ids.start}
          value={props.startId}
        />
      ) : null}
    </View>
  );
}

export default RotationFields;
