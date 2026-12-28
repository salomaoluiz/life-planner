import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { expensePalette } from "@presentation/constants/expenseAppearance";

export interface UnderlineTab {
  id: string;
  label: string;
  testID?: string;
}

export interface UnderlineTabsProps {
  /** Spoken for the strip ("Routine sections") */
  accessibilityLabel: string;
  onSelect: (id: string) => void;
  selected: string;
  /** `default` is the web strip (gap 6, tabs 16 px apart); `compact` is the phone strip (padding 0x8, each tab fills an equal share) */
  size?: "compact" | "default";
  tabs: UnderlineTab[];
  testID?: string;
}

const HEIGHT = 44;
const UNDERLINE = 3;

// Spec 187 (artboards "Web · Rotina Gastos", "Celular · Gastos"): a strip with a 1 px line under it; every tab is 44 px high with
// padding 0x16 (web), a 14/700 muted label, and the picked one has a 14/800 label in the deep accent with a 3 px accent
// underline. `role=tablist` / `tab` + `aria-selected`.
function UnderlineTabs(props: UnderlineTabsProps) {
  const { colors, isDark } = useKitTheme();
  const palette = expensePalette(isDark);
  const compact = props.size === "compact";
  const styles = StyleSheet.create({
    root: {
      borderBottomColor: colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
      gap: compact ? 0 : 6,
      paddingHorizontal: compact ? 8 : 0,
    },
    tab: {
      alignItems: "center",
      height: HEIGHT,
      justifyContent: "center",
      paddingHorizontal: compact ? 0 : 16,
      ...(compact ? { flex: 1 } : {}),
    },
    underline: {
      backgroundColor: colors.accentText,
      bottom: 0,
      height: UNDERLINE,
      left: 0,
      position: "absolute",
      right: 0,
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="tablist"
      nativeID={props.testID}
      style={styles.root}
      testID={props.testID}
    >
      {props.tabs.map((tab) => {
        const selected = tab.id === props.selected;

        return (
          <Touchable
            accessibilityRole="tab"
            focusRadius={0}
            key={tab.id}
            minTouchTarget={false}
            onPress={() => props.onSelect(tab.id)}
            selected={selected}
            style={styles.tab}
            testID={tab.testID}
          >
            <Text.Body
              color={selected ? palette.tabSelectedText : colors.textSecondary}
              size={14}
              value={tab.label}
              weight={selected ? "800" : "700"}
            />
            {selected ? <View style={styles.underline} /> : null}
          </Touchable>
        );
      })}
    </View>
  );
}

export default UnderlineTabs;
