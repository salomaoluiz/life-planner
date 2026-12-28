import { View } from "react-native";

import { ChipGroup, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import routineTestIds from "@screens/Routine/testIds";

export interface AssigneeChipsProps {
  members: ReturnType<typeof useRoutineMembers>["members"];
  onChange: (ids: string[]) => void;
  value: string[];
}

// Spec 173 FR 12, 27: chips of the accepted members ("You" first); none selected means any member. Family routines
// only.
function AssigneeChips({ members, onChange, value }: AssigneeChipsProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();

  return (
    <View style={{ gap: spacing.xs }}>
      <ChipGroup
        label={t("routines.task.assignees")}
        mode="multiple"
        onChange={onChange}
        options={members.map((member) => ({
          icon: value.includes(member.userId) ? "check" : undefined,
          label: member.isSelf ? t("routines.task.you") : member.name,
          testID: routineTestIds.task.assignee(member.userId),
          value: member.userId,
        }))}
        value={value}
      />
      <Text.Caption tone="secondary" value={t("routines.task.assigneesHint")} />
    </View>
  );
}

export default AssigneeChips;
