import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface TemplateLine {
  name: string;
  summary: string;
}

export interface TemplateLinesProps {
  lines: TemplateLine[];
  testID?: string;
  /** One column on the phone, two on the dialog */
  twoColumns?: boolean;
}

// Spec 184 (artboard "Web · Nova rotina: escolher"): the task lines of a template card, in 2 columns with a gap of 6 and 18,
// "name" 13/800 then " · summary" 13/600.
const LINES = { columnGap: 18, rowGap: 6 };

function TemplateLines({ lines, testID, twoColumns }: TemplateLinesProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    cell: { flexBasis: "46%", flexGrow: 1, minWidth: 0 },
    grid: {
      columnGap: LINES.columnGap,
      flexDirection: "row",
      flexWrap: "wrap",
      rowGap: LINES.rowGap,
    },
    single: { rowGap: LINES.rowGap },
  });

  return (
    <View style={twoColumns ? styles.grid : styles.single} testID={testID}>
      {lines.map((line, index) => (
        <View key={`${line.name}-${index}`} style={twoColumns && styles.cell}>
          <Text.Caption color={colors.textSecondary} size={13} weight="600">
            <Text.Caption color={colors.textPrimary} size={13} weight="800">
              {line.name}
            </Text.Caption>
            {line.summary ? ` · ${line.summary}` : ""}
          </Text.Caption>
        </View>
      ))}
    </View>
  );
}

export default TemplateLines;
