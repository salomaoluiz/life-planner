import { ReactNode } from "react";
import { View } from "react-native";

import { Card, Icon, Text, TextProps, Touchable } from "@components";

import useStyles from "./styles";

export interface TodaySectionProps {
  children: ReactNode;
  // A collapsible section is a pressable row (the phone's "Done and skipped · 3"); without it, a plain heading.
  collapsible?: {
    onToggle: () => void;
    open: boolean;
    toggleTestID: string;
  };
  testID?: string;
  title: string;
  // `expense` for the previous days, `income` for the closing done section, `secondary` otherwise.
  tone?: TextProps["tone"];
}

// Spec 174 FR 20: a section of the day: the heading (13/800 in the artboards) and its rows.
function TodaySection(props: TodaySectionProps) {
  const { styles, theme } = useStyles();
  const collapsible = props.collapsible;

  function renderHeading() {
    if (!collapsible) {
      return (
        <Text.BodyStrong
          accessibilityRole="header"
          tone={props.tone ?? "secondary"}
          value={props.title}
        />
      );
    }

    return (
      <Card padding="none">
        <Touchable
          accessibilityRole="button"
          expanded={collapsible.open}
          onPress={collapsible.onToggle}
          style={styles.toggle}
          testID={collapsible.toggleTestID}
        >
          <View style={styles.row}>
            <Text.BodyStrong
              tone={props.tone ?? "secondary"}
              value={props.title}
            />
            <Icon
              color={theme.colors.textSecondary}
              name={collapsible.open ? "chevron-down" : "chevron-right"}
              size={theme.sizes.size.iconMd}
            />
          </View>
        </Touchable>
      </Card>
    );
  }

  return (
    <View style={styles.root} testID={props.testID}>
      {renderHeading()}
      {!collapsible || collapsible.open ? (
        <View style={styles.body}>{props.children}</View>
      ) : null}
    </View>
  );
}

export default TodaySection;
