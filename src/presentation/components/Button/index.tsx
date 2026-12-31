import { ActivityIndicator, StyleProp, ViewStyle } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

import useStyles, { ButtonSize, ButtonVariant } from "./styles";

export interface ButtonProps {
  accessibilityLabel?: string;
  /** Legacy, kept until spec 014: ignored, use Button.Destructive / Button.Secondary */
  customStyles?: { backgroundColor?: string; textColor?: string };
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: string;
  /** Ghost only: zero horizontal padding so the label lines up with the content edge; use for section actions */
  inline?: boolean;
  label: string;
  loading?: boolean;
  /** Truncates the label to this many lines (RN ellipsizes at the tail); the accessibility label stays complete */
  numberOfLines?: number;
  onPress: () => void;
  /** `detail` (spec 178): 44 px, radius 12, padding 16 (18 on the primary), the action of the week detail bar; pair with `strong`.
   * `slim` / `slimCompact` (spec 179): 40 px, radius 12, 13/800, padding 14 / 12 (alert card, phone missed rows); pair with `strong`.
   * `row` (spec 179): 44 px, radius 12, padding 14 (16 on the primary), the action of an overdue row; pair with `strong`.
   * `mark` / `markCompact` (spec 185): 40 px, radius 10, 13/800, padding 14 / 12 (the Mark done button of a maintenance row, the Rooms button of the phone header); pair with `strong`.
   * `sm` (spec 176): 44 px high, radius 12, the Apply of a card row; `dialog` (spec 177): 48 px, radius 12, the footer
   * button of a request dialog; `sheet`: 52 px, radius 14, the full-width send button of the phone sheet.
   * Spec 184: `footer` 44 px, radius 12, padding 18 (20 on the primary); `card` and `adjust` 36 px, radius 10, padding 14 and 12;
   * `pick` 40 px, radius 12, padding 16; `cta` 48 px, radius 14 (the full-width button of the phone sheet); pair with `strong`.
   * Spec 187: `link` is the footer button of the link dialog (44 px, radius 10, padding 18, 20 on the primary); `listAction` is the
   * button of the expenses list header (40 px, radius 10, padding 16 on the primary, 12 on the others); pair with `strong` */
  size?: ButtonSize;
  /** Spec 177: the 800 weight of the design's buttons (14 px on `sm`, 15 px otherwise) */
  strong?: boolean;
  /** Style of the container, for layout only (for example `flex: 1` in a row) */
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** Ghost ("Delete ..." in edit forms) and, spec 185, Outline (the Delete of a room row); ignored by the other variants */
  tone?: "expense";
  /** Rendered after the label inside the button (e.g. the Integrations count chip, spec 165) */
  trailing?: React.ReactNode;
}

function ButtonBase(props: ButtonProps & { variant: ButtonVariant }) {
  const { colors, radius, sizes, spacing } = useKitTheme();
  const { iconColor, labelColor, styles } = useStyles(
    props.variant,
    props.size ?? "md",
    !!props.fullWidth,
    props.tone,
    props.inline,
    props.disabled,
  );
  const { testID } = props;

  let leading = null;
  if (props.loading) {
    leading = (
      <ActivityIndicator
        color={iconColor}
        size="small"
        testID={testID && `${testID}-spinner`}
      />
    );
  } else if (props.icon) {
    leading = (
      <Icon
        color={iconColor}
        name={props.icon}
        size={sizes.iconMd}
        testID={testID && `${testID}-icon`}
      />
    );
  }

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      accessibilityRole="button"
      busy={props.loading}
      dimWhenDisabled={props.variant !== "primary"}
      disabled={props.disabled}
      focusRadius={radius.md}
      focusRingColor={props.variant === "primary" ? colors.onAccent : undefined}
      hitSlop={
        props.variant === "ghost" && props.inline
          ? { left: spacing.xs, right: spacing.xs }
          : undefined
      }
      onPress={props.onPress}
      style={props.style ? [styles.root, props.style] : styles.root}
      testID={testID}
    >
      {leading}
      <Text.BodyStrong
        color={labelColor}
        numberOfLines={props.numberOfLines}
        {...(props.strong
          ? {
              size: strongSize(props.size),
              weight: "800" as const,
            }
          : {})}
        testID={testID && `${testID}-label`}
        value={props.label}
      />
      {props.trailing}
    </Touchable>
  );
}

function Destructive(props: ButtonProps) {
  return <ButtonBase {...props} variant="destructive" />;
}

function Ghost(props: ButtonProps) {
  return <ButtonBase {...props} variant="ghost" />;
}
/** Spec 177: the surface fill with a line, the Refuse and Cancel buttons of the request dialogs */
function Outline(props: ButtonProps) {
  return <ButtonBase {...props} variant="outline" />;
}
function Primary(props: ButtonProps) {
  return <ButtonBase {...props} variant="primary" />;
}
function Secondary(props: ButtonProps) {
  return <ButtonBase {...props} variant="secondary" />;
}
// The 800 weight of the design's buttons: 14 px on `sm`, `detail` and `row`, 13 px on the slim ones, 15 px otherwise.
function strongSize(size: ButtonProps["size"]): number {
  if (
    size === "sm" ||
    size === "detail" ||
    size === "row" ||
    size === "footer" ||
    size === "pick"
  ) {
    return 14;
  }

  return size === "slim" ||
    size === "slimCompact" ||
    size === "card" ||
    size === "adjust" ||
    size === "listAction" ||
    size === "mark" ||
    size === "markCompact"
    ? 13
    : 15;
}

/**
 * One Primary per screen or sheet. Cancel is never red (use Secondary or the
 * sheet's close button). Destructive only for delete/leave/remove.
 */
const Button = {
  Destructive,
  /** Legacy, kept until spec 014: use Button.Primary */
  Filled: Primary,
  Ghost,
  Outline,
  /** Legacy, kept until spec 014: use Button.Secondary */
  Outlined: Secondary,
  Primary,
  Secondary,
  /** Legacy, kept until spec 014: use Button.Ghost */
  Text: Ghost,
};

export default Button;
