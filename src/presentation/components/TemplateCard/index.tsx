import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import Button from "@components/Button";
import { IconButton } from "@components/Icon";
import IconTile from "@components/IconTile";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface TemplateCardProps {
  /** `tap` only: the 1 px line of the choose step of the phone sheet (the Templates screen has none) */
  bordered?: boolean;
  color: string;
  icon: string;
  /** Spec 184: the menu of a saved template: it receives the kebab button as its anchor and returns the anchor with the menu */
  menu?: (anchor: ReactNode) => ReactNode;
  menuLabel?: string;
  menuTestID?: string;
  meta: string;
  name: string;
  onMenu?: () => void;
  onUse: () => void;
  /** The first task names ("A, B, C and 5 more") */
  preview?: string;
  testID: string;
  tint: string;
  useLabel: string;
  useTestID: string;
  /** `grid` is the web card (a "Use template" button); `tap` the phone one (the whole card is the target); `row` a phone row
   * of a saved template (the kebab at its end) */
  variant: "grid" | "row" | "tap";
}

// Spec 184 (artboards "Web · Modelos", "Celular · Nova rotina por modelo" and "Celular · Modelos"). Web: white, 1 px line, radius 18,
// padding 16/18, gap 10, a 40x40 tile of radius 12, name 15/800, count 12/700, preview 13/600 (line 1.45), "Use template" h36
// padding 0 14 radius 10 with a line, 13/800. Phone: radius 16, tile 36 radius 10, padding 12/14 (14 in the sheet), gap 4 (6).
const CARD = {
  grid: {
    gap: 10,
    padding: 18,
    paddingV: 16,
    radius: 18,
    tile: 40,
    tileRadius: 12,
  },
  kebab: { grid: 36, gridRadius: 10, row: 44, rowRadius: 12 },
  phone: { padding: 12, paddingH: 14, radius: 16, tile: 36, tileRadius: 10 },
};
const PREVIEW_LINE = 19;

// The whole card of the phone sheet has a line (padding 14, gap 6); the plain phone card has none (padding 12x14, gap 4).
function spacingOf(
  grid: boolean,
  bordered: boolean,
  variant: TemplateCardProps["variant"],
) {
  if (grid) {
    return {
      gap: CARD.grid.gap,
      horizontal: CARD.grid.padding,
      vertical: CARD.grid.paddingV,
    };
  }

  if (bordered) {
    return {
      gap: variant === "tap" ? 6 : 4,
      horizontal: 14,
      vertical: 14,
    };
  }

  return {
    gap: 4,
    horizontal: CARD.phone.paddingH,
    vertical: CARD.phone.padding,
  };
}

function TemplateCard(props: TemplateCardProps) {
  const { colors } = useKitTheme();
  const grid = props.variant === "grid";
  const phone = grid ? CARD.grid : CARD.phone;
  const spacing = spacingOf(grid, !!props.bordered, props.variant);
  const styles = StyleSheet.create({
    head: { alignItems: "center", flexDirection: "row", gap: 12 },
    root: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: phone.radius,
      borderWidth: grid || props.bordered ? 1 : 0,
      gap: spacing.gap,
      paddingHorizontal: spacing.horizontal,
      paddingVertical: spacing.vertical,
    },
    texts: { flex: 1, minWidth: 0 },
    use: { alignSelf: "flex-start" },
  });
  const tile = (
    <IconTile
      color={props.color}
      cornerRadius={phone.tileRadius}
      diameter={phone.tile}
      glyphSize={grid ? 22 : 20}
      name={props.icon}
      tint={props.tint}
    />
  );
  const titles = (
    <View style={styles.texts}>
      <Text.Body
        numberOfLines={1}
        size={15}
        testID={`${props.testID}-name`}
        value={props.name}
        weight="800"
      />
      {props.variant === "tap" ? null : (
        <Text.Caption
          size={12}
          testID={`${props.testID}-meta`}
          tone="secondary"
          value={props.meta}
          weight="700"
        />
      )}
    </View>
  );
  const preview = props.preview ? (
    <Text.Caption
      color={colors.textPrimary}
      lineHeight={PREVIEW_LINE}
      size={13}
      testID={`${props.testID}-preview`}
      value={props.preview}
      weight="600"
    />
  ) : null;

  const kebab = props.onMenu ? (
    <IconButton
      accessibilityLabel={props.menuLabel ?? ""}
      cornerRadius={grid ? CARD.kebab.gridRadius : CARD.kebab.rowRadius}
      diameter={grid ? CARD.kebab.grid : CARD.kebab.row}
      name="dots-horizontal"
      onPress={props.onMenu}
      size={16}
      testID={props.menuTestID}
      variant={grid ? "outlined" : "soft"}
    />
  ) : null;
  const kebabSlot = kebab && props.menu ? props.menu(kebab) : kebab;

  if (props.variant === "tap") {
    return (
      <Touchable
        accessibilityLabel={`${props.useLabel}: ${props.name}`}
        accessibilityRole="button"
        focusRadius={CARD.phone.radius}
        minTouchTarget={false}
        onPress={props.onUse}
        style={styles.root}
        testID={props.useTestID}
      >
        <View style={styles.head}>
          {tile}
          {titles}
          <Text.Caption
            size={12}
            tone="secondary"
            value={props.meta}
            weight="700"
          />
        </View>
        {preview}
      </Touchable>
    );
  }

  if (props.variant === "row") {
    return (
      <View style={styles.root} testID={props.testID}>
        <View style={styles.head}>
          {tile}
          {titles}
          {kebabSlot}
        </View>
        {preview}
      </View>
    );
  }

  return (
    <View style={styles.root} testID={props.testID}>
      <View style={styles.head}>
        {tile}
        {titles}
        {kebabSlot}
      </View>
      {preview}
      <Button.Outline
        label={props.useLabel}
        onPress={props.onUse}
        size="card"
        strong
        style={styles.use}
        testID={props.useTestID}
      />
    </View>
  );
}

export default TemplateCard;
