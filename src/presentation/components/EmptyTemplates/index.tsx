import { StyleSheet, View } from "react-native";

import Button from "@components/Button";
import IconTile from "@components/IconTile";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface EmptyGroupTile {
  count: string;
  icon: string;
  key: string;
  label: string;
  testID: string;
  tileColor: string;
  tint: string;
}

export interface EmptyTemplatesProps {
  allLabel: string;
  allTestID: string;
  body: string;
  compact?: boolean;
  onAll: () => void;
  onGroup: (key: string) => void;
  onScratch: () => void;
  scratchLabel: string;
  scratchTestID: string;
  testID: string;
  tiles: EmptyGroupTile[];
  title: string;
}

// Spec 184 (artboard "Web · Rotinas sem nenhuma rotina"): a white card of radius 24, padding 40, gap 22, centered; the title
// 22/800, the body 14/600 (line 1.5, max 560), five group tiles in a row (a 1 px line, radius 18, padding 20/16, gap 10, a 52 px
// tile of radius 16 with a 26 px glyph, the name 15/800 and "N templates" 12/700), then "Create from scratch" (h44, padding 0
// 18, radius 12, a line) and the link "See all templates" (14/800, accent).
const CARD = { gap: 22, padding: 40, radius: 24 };
const TILE = {
  gap: 10,
  glyph: 26,
  padding: 16,
  paddingV: 20,
  radius: 18,
  size: 52,
  tileRadius: 16,
};

function EmptyTemplates(props: EmptyTemplatesProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    actions: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      justifyContent: "center",
    },
    intro: { alignItems: "center", gap: 6, maxWidth: 560 },
    root: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: CARD.radius,
      gap: CARD.gap,
      padding: props.compact ? 20 : CARD.padding,
    },
    tile: {
      alignItems: "center",
      borderColor: colors.border,
      borderRadius: TILE.radius,
      borderWidth: 1,
      flexBasis: props.compact ? "45%" : 120,
      flexGrow: 1,
      gap: TILE.gap,
      paddingHorizontal: TILE.padding,
      paddingVertical: TILE.paddingV,
    },
    tiles: { flexDirection: "row", flexWrap: "wrap", gap: 14, width: "100%" },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <View style={styles.intro}>
        <Text.Heading
          accessibilityRole="header"
          align="center"
          size={22}
          value={props.title}
          weight="800"
        />
        <Text.Body
          align="center"
          lineHeight={21}
          size={14}
          tone="secondary"
          value={props.body}
          weight="600"
        />
      </View>
      <View style={styles.tiles}>
        {props.tiles.map((tile) => (
          <Touchable
            accessibilityLabel={`${tile.label}, ${tile.count}`}
            accessibilityRole="button"
            focusRadius={TILE.radius}
            key={tile.key}
            minTouchTarget={false}
            onPress={() => props.onGroup(tile.key)}
            style={styles.tile}
            testID={tile.testID}
          >
            <IconTile
              color={tile.tileColor}
              cornerRadius={TILE.tileRadius}
              diameter={TILE.size}
              glyphSize={TILE.glyph}
              name={tile.icon}
              tint={tile.tint}
            />
            <Text.Body
              align="center"
              size={15}
              value={tile.label}
              weight="800"
            />
            <Text.Caption
              align="center"
              size={12}
              tone="secondary"
              value={tile.count}
              weight="700"
            />
          </Touchable>
        ))}
      </View>
      <View style={styles.actions}>
        <Button.Outline
          label={props.scratchLabel}
          onPress={props.onScratch}
          size="footer"
          strong
          testID={props.scratchTestID}
        />
        <Button.Ghost
          label={props.allLabel}
          onPress={props.onAll}
          size="footer"
          strong
          testID={props.allTestID}
        />
      </View>
    </View>
  );
}

export default EmptyTemplates;
