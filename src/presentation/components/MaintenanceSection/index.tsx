import { Children, ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface MaintenanceSectionProps {
  /** The rows (`MaintenanceRow`); each gets a line above it except the first */
  children: ReactNode;
  count: string;
  /** The title is in the danger color for the Overdue section */
  danger?: boolean;
  testID?: string;
  title: string;
}

// Spec 185 (artboard "Web · Manutenção"): a section of the Maintenance screen: a 16/800 title and a 12/700 count (gap 10) over a
// white card (line, radius 18) whose rows are separated by a 1 px line, none above the first.
function MaintenanceSection(props: MaintenanceSectionProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 18,
      borderWidth: 1,
      overflow: "hidden",
    },
    heading: { alignItems: "baseline", flexDirection: "row", gap: 10 },
    root: { gap: 10 },
    separated: { borderTopColor: colors.surfaceRaised, borderTopWidth: 1 },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <View accessibilityRole="header" style={styles.heading}>
        <Text.Heading
          color={props.danger ? colors.expense : colors.textPrimary}
          size={16}
          value={props.title}
          weight="800"
        />
        <Text.Caption
          color={colors.textSecondary}
          size={12}
          testID={props.testID && `${props.testID}-count`}
          value={props.count}
          weight="700"
        />
      </View>
      <View style={styles.card} testID={props.testID && `${props.testID}-card`}>
        {Children.toArray(props.children).map((child, index) => (
          <View
            key={index}
            style={index === 0 ? undefined : styles.separated}
            testID={props.testID && `${props.testID}-row-${index}`}
          >
            {child}
          </View>
        ))}
      </View>
    </View>
  );
}

export default MaintenanceSection;
