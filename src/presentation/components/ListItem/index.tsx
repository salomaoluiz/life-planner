import { memo } from "react";
import { StyleSheet, View } from "react-native";

import Divider from "@components/Divider";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ListItemProps {
  accessibilityLabel?: string;
  /** The title in the expense color: a row that deletes something (spec 173) */
  destructive?: boolean;
  /** Dimmed and not pressable, still announced as a (disabled) button (a menu entry that does not apply, spec 173) */
  disabled?: boolean;
  divider?: boolean;
  /** Tints the row (the favorite account, spec 094.2) */
  highlight?: boolean;
  /** Horizontal padding inside the pressable area, so the content doesn't touch the hover edge */
  inset?: boolean;
  leading?: React.ReactNode;
  /** Extra line under the subtitle, e.g. a status badge */
  meta?: React.ReactNode;
  onLongPress?: () => void;
  onPress?: () => void;
  selected?: boolean;
  /** Spec 061: strike the title through (a row being deleted). */
  strikethrough?: boolean;
  subtitle?: string;
  testID?: string;
  title: string;
  /** Drawn right after the title, e.g. the favorite star (spec 094.2) */
  titleTrailing?: React.ReactNode;
  trailing?: React.ReactNode;
}

const MIN_HEIGHT = 56;

function ListItem(props: ListItemProps) {
  const { colors, spacing } = useKitTheme();
  const { testID } = props;
  const styles = StyleSheet.create({
    row: {
      alignItems: "center",
      backgroundColor: props.highlight ? colors.warningSoft : undefined,
      flexDirection: "row",
      gap: spacing.sm,
      minHeight: MIN_HEIGHT,
      paddingHorizontal: props.inset ? spacing.sm : 0,
      paddingVertical: spacing.sm,
    },
    text: { flex: 1, minWidth: 0 },
    title: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
  });

  const content = (
    <>
      {props.leading}
      <View style={styles.text}>
        {props.titleTrailing ? (
          <View style={styles.title}>
            <Text.BodyStrong
              numberOfLines={1}
              strikethrough={props.strikethrough}
              testID={testID && `${testID}-title`}
              tone={props.destructive ? "expense" : undefined}
              value={props.title}
            />
            {props.titleTrailing}
          </View>
        ) : (
          <Text.BodyStrong
            numberOfLines={1}
            strikethrough={props.strikethrough}
            testID={testID && `${testID}-title`}
            tone={props.destructive ? "expense" : undefined}
            value={props.title}
          />
        )}
        {props.subtitle ? (
          <Text.Caption
            numberOfLines={1}
            testID={testID && `${testID}-subtitle`}
            value={props.subtitle}
          />
        ) : null}
        {props.meta}
      </View>
      {props.trailing}
    </>
  );

  const interactive =
    !!props.onPress || !!props.onLongPress || !!props.disabled;

  return (
    <View>
      {interactive ? (
        <Touchable
          accessibilityLabel={props.accessibilityLabel ?? props.title}
          accessibilityRole="button"
          disabled={props.disabled}
          onLongPress={props.onLongPress}
          onPress={props.onPress}
          selected={props.selected}
          style={styles.row}
          testID={testID}
        >
          {content}
        </Touchable>
      ) : (
        <View style={styles.row} testID={testID}>
          {content}
        </View>
      )}
      {props.divider ? (
        <Divider inset testID={testID && `${testID}-divider`} />
      ) : null}
    </View>
  );
}

export default memo(ListItem);
