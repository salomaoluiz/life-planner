import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ScreenHeaderProps {
  actions?: React.ReactNode;
  /** Makes the title block a button with a chevron (section pickers) */
  onTitlePress?: () => void;
  overline?: string;
  subtitle?: string;
  testID?: string;
  title: string;
  titleAccessibilityLabel?: string;
}

/** The title block never shrinks below this width: the actions wrap to the next row first. */
const MIN_TITLE_WIDTH = 160;

function ScreenHeader(props: ScreenHeaderProps) {
  const { colors, spacing } = useKitTheme();
  const { testID } = props;
  const styles = StyleSheet.create({
    actions: {
      alignItems: "center",
      columnGap: spacing.xs,
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "flex-end",
      marginLeft: "auto",
      maxWidth: "100%",
      rowGap: spacing.xs,
    },
    root: {
      alignItems: "center",
      columnGap: spacing.sm,
      flexDirection: "row",
      flexWrap: "wrap",
      rowGap: spacing.xs,
    },
    text: { gap: spacing.xxs },
    textArea: {
      flexBasis: MIN_TITLE_WIDTH,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
    },
    titleButton: { alignSelf: "flex-start", justifyContent: "center" },
    titleRow: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
  });

  function renderTitle() {
    const title = (
      <Text.Title
        accessibilityRole="header"
        testID={testID && `${testID}-title`}
        value={props.title}
      />
    );

    if (!props.onTitlePress) {
      return title;
    }

    return (
      <View style={styles.titleRow}>
        {title}
        <Icon color={colors.textPrimary} name="chevron-down" size={20} />
      </View>
    );
  }

  function renderText() {
    const text = (
      <View style={styles.text}>
        {props.overline ? (
          <Text.Overline
            testID={testID && `${testID}-overline`}
            tone="secondary"
            value={props.overline}
          />
        ) : null}
        {renderTitle()}
        {props.subtitle ? (
          <Text.Caption
            testID={testID && `${testID}-subtitle`}
            value={props.subtitle}
          />
        ) : null}
      </View>
    );

    if (!props.onTitlePress) {
      return text;
    }

    return (
      <Touchable
        accessibilityLabel={props.titleAccessibilityLabel ?? props.title}
        accessibilityRole="button"
        minTouchTarget
        onPress={props.onTitlePress}
        style={styles.titleButton}
        testID={testID && `${testID}-title-button`}
      >
        {text}
      </Touchable>
    );
  }

  return (
    <View style={styles.root} testID={testID}>
      <View style={styles.textArea}>{renderText()}</View>
      {props.actions ? (
        <View style={styles.actions}>{props.actions}</View>
      ) : null}
    </View>
  );
}

export default ScreenHeader;
