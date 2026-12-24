import { ReactNode } from "react";
import { View } from "react-native";

import { Card, CountPill, Icon, Text, TextProps, Touchable } from "@components";

import useStyles from "./styles";

export interface TodaySectionProps {
  // Spec 179: the danger count pill next to the title ("From previous days": the viewer's own overdue).
  badge?: { count: number; label: string; testID?: string };
  children: ReactNode;
  // A collapsible section is a pressable row (the phone's "Done and skipped · 3"); without it, a plain heading.
  collapsible?: {
    onToggle: () => void;
    open: boolean;
    toggleTestID: string;
  };
  // Spec 179: the link row under the rows ("See all (N)", 48 px, centered, 14/800 in the link color).
  footerLink?: { label: string; onPress: () => void; testID?: string };
  testID?: string;
  title: string;
  // `expense` for the previous days, `income` for the closing done section, `secondary` otherwise.
  tone?: TextProps["tone"];
}

const LINK_CHEVRON = 16;

// Spec 174 FR 20: a section of the day: the heading (13/800 in the artboards) and its rows.
function TodaySection(props: TodaySectionProps) {
  const { styles, theme } = useStyles();
  const collapsible = props.collapsible;

  function renderHeading() {
    if (!collapsible) {
      return (
        <View style={styles.row}>
          <Text.BodyStrong
            accessibilityRole="header"
            tone={props.tone ?? "secondary"}
            value={props.title}
          />
          {props.badge ? (
            <CountPill
              accessibilityLabel={props.badge.label}
              count={props.badge.count}
              testID={props.badge.testID}
              tone="danger"
            />
          ) : null}
        </View>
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
        <View style={styles.body}>
          {props.children}
          {props.footerLink ? (
            <Touchable
              accessibilityRole="link"
              onPress={props.footerLink.onPress}
              style={styles.link}
              testID={props.footerLink.testID}
            >
              <Text.BodyStrong
                color={theme.colors.accentText}
                size={14}
                value={props.footerLink.label}
                weight="800"
              />
              <Icon
                color={theme.colors.accentText}
                name="chevron-right"
                size={LINK_CHEVRON}
              />
            </Touchable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export default TodaySection;
