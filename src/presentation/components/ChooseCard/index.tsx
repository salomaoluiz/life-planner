import { StyleSheet, View } from "react-native";

import Button from "@components/Button";
import IconTile from "@components/IconTile";
import TemplateLines, { TemplateLine } from "@components/TemplateLines";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ChooseCardProps {
  color: string;
  icon: string;
  lines: TemplateLine[];
  meta: string;
  name: string;
  onUse: () => void;
  testID: string;
  tint: string;
  useLabel: string;
  useTestID: string;
}

// Spec 184 (artboard "Web · Nova rotina: escolher"): a template of the right column: a 1 px line, radius 18, padding 18/20, gap 12,
// a 44x44 tile of radius 12, the name 16/800, "8 tasks · from the app" 12/700, "Use" (h40, padding 0 16, radius 12, primary) and
// the task lines in two columns.
const CARD = {
  gap: 12,
  padding: 20,
  paddingV: 18,
  radius: 18,
  tile: 44,
  tileRadius: 12,
};

function ChooseCard(props: ChooseCardProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    head: { alignItems: "center", flexDirection: "row", gap: CARD.gap },
    root: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: CARD.radius,
      borderWidth: 1,
      gap: CARD.gap,
      paddingHorizontal: CARD.padding,
      paddingVertical: CARD.paddingV,
    },
    texts: { flex: 1, minWidth: 0 },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <View style={styles.head}>
        <IconTile
          color={props.color}
          cornerRadius={CARD.tileRadius}
          diameter={CARD.tile}
          glyphSize={22}
          name={props.icon}
          tint={props.tint}
        />
        <View style={styles.texts}>
          <Text.Body
            size={16}
            testID={`${props.testID}-name`}
            value={props.name}
            weight="800"
          />
          <Text.Caption
            size={12}
            testID={`${props.testID}-meta`}
            tone="secondary"
            value={props.meta}
            weight="700"
          />
        </View>
        <Button.Primary
          label={props.useLabel}
          onPress={props.onUse}
          size="pick"
          strong
          testID={props.useTestID}
        />
      </View>
      <TemplateLines lines={props.lines} twoColumns />
    </View>
  );
}

export default ChooseCard;
