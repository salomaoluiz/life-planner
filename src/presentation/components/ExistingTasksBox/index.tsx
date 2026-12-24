import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ExistingTasksBoxProps {
  lines: string[];
  testID?: string;
}

// Spec 184 (artboard "Web · Adicionar tarefas de um modelo"): the "Already in this routine" box: page fill, radius 14, padding
// 10x14, gap 6, one line 13/700 per task.
const BOX = { gap: 6, paddingH: 14, paddingV: 10, radius: 14 };

function ExistingTasksBox(props: ExistingTasksBoxProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      backgroundColor: colors.background,
      borderRadius: BOX.radius,
      gap: BOX.gap,
      paddingHorizontal: BOX.paddingH,
      paddingVertical: BOX.paddingV,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      {props.lines.map((line) => (
        <Text.Body
          color={colors.textPrimary}
          key={line}
          size={13}
          value={line}
          weight="700"
        />
      ))}
    </View>
  );
}

export default ExistingTasksBox;
