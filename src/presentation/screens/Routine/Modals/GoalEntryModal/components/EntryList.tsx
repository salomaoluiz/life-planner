import { StyleSheet, View } from "react-native";

import { Button, Divider, SurfaceBlock, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { GoalEntryRow } from "../models/goalEntryUIModel";

export interface EntryListProps {
  // Phone: only the last entries, the time column narrower.
  compact: boolean;
  disabled: boolean;
  entries: GoalEntryRow[];
  onRemove: (entryId: string, amount: number) => void;
}

const ids = routineTestIds.goal;
const COMPACT_LAST = 4;

// Spec 191 FR 17: the entries of the day with their time, "+2 copos" and "Apagar" (the last 4 on the phone).
function EntryList(props: EntryListProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    label: { flex: 1 },
    row: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.sm,
      minHeight: 44,
      paddingHorizontal: spacing.md,
    },
    time: { width: props.compact ? 48 : 56 },
  });
  const rows = props.compact
    ? props.entries.slice(-COMPACT_LAST)
    : props.entries;

  if (rows.length === 0) {
    return null;
  }

  return (
    <SurfaceBlock variant={props.compact ? "listPhone" : "list"}>
      {rows.map((entry, index) => (
        <View key={entry.id}>
          {index > 0 ? <Divider /> : null}
          <View style={styles.row}>
            <View style={styles.time}>
              <Text.Caption
                size={13}
                tone="secondary"
                value={entry.time}
                weight="700"
              />
            </View>
            <View style={styles.label}>
              <Text.BodyStrong value={entry.label} />
            </View>
            <Button.Ghost
              accessibilityLabel={t("routines.goal.deleteEntry")}
              disabled={props.disabled}
              inline
              label={t("routines.goal.deleteEntry")}
              onPress={() => props.onRemove(entry.id, entry.amount)}
              testID={ids.modalEntryDelete(entry.id)}
              tone="expense"
            />
          </View>
        </View>
      ))}
    </SurfaceBlock>
  );
}

export default EntryList;
