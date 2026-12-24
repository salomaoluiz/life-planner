import { ScrollView, View } from "react-native";

import Badge from "@components/Badge";
import Button from "@components/Button";
import CountPill from "@components/CountPill";
import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";

import useStyles from "./styles";

const ROW_ICON_SIZE = 22;
const CHEVRON_SIZE = 16;

export interface NavigationRailChild {
  badge?: string;
  /** Spec 177: a numeric pill (min 22 px, radius 11, accent fill, 12/800; "99+" above 99), hidden at 0 */
  count?: number;
  /** Spoken for the row when it carries a count ("Today, 2 requests") */
  countLabel?: string;
  countTestID?: string;
  /** Spec 179: `danger` is the overdue pill of the Today item (default `accent`, the requests pill) */
  countTone?: "accent" | "danger";
  label: string;
  path: string;
  testID: string;
}

export interface NavigationRailItem {
  badge?: string;
  children?: NavigationRailChild[];
  icon: string;
  label: string;
  routeName: string;
  testID: string;
}

export interface NavigationRailProps {
  activeChildPath?: string;
  activeRouteName: string;
  addLabel: string;
  appName: string;
  items: NavigationRailItem[];
  onAddPress: () => void;
  onChildPress?: (path: string) => void;
  onProfilePress: () => void;
  onTabPress: (routeName: string) => void;
  profileLabel: string;
  testID?: string;
}

function NavigationRail(props: NavigationRailProps) {
  const { styles, theme } = useStyles();

  function renderChild(child: NavigationRailChild) {
    const selected = child.path === props.activeChildPath;

    return (
      <Touchable
        accessibilityLabel={child.countLabel ?? child.label}
        accessibilityRole={"tab"}
        key={child.path}
        onPress={() => props.onChildPress?.(child.path)}
        selected={selected}
        style={[styles.child, selected && styles.rowActive]}
        testID={child.testID}
      >
        {selected ? (
          <Text.BodyStrong
            color={theme.colors.accentText}
            value={child.label}
          />
        ) : (
          <Text.Body color={theme.colors.textSecondary} value={child.label} />
        )}
        {child.count ? (
          <View style={styles.countPill}>
            <CountPill
              count={child.count}
              testID={child.countTestID}
              tone={child.countTone}
            />
          </View>
        ) : null}
        {child.badge ? (
          <View style={styles.badge}>
            <Badge
              label={child.badge}
              testID={`${child.testID}-badge`}
              tone="warning"
            />
          </View>
        ) : null}
      </Touchable>
    );
  }

  function renderItem(item: NavigationRailItem) {
    const active = item.routeName === props.activeRouteName;
    const expandable = !!item.children?.length;
    const expanded = expandable && active;
    const highlighted = active && !expandable;
    const color = active ? theme.colors.accentText : theme.colors.textSecondary;
    // Spec 165 FR 35: the parent badge (the open "To record" count) shows while the section is collapsed;
    // expanded, the badge lives on the child itself.
    const badge = !expandable || !expanded ? item.badge : undefined;

    return (
      <View key={item.routeName}>
        <Touchable
          accessibilityLabel={item.label}
          accessibilityRole={"tab"}
          expanded={expandable ? expanded : undefined}
          onPress={() => props.onTabPress(item.routeName)}
          selected={highlighted}
          style={[styles.row, highlighted && styles.rowActive]}
          testID={item.testID}
        >
          <Icon color={color} name={item.icon} size={ROW_ICON_SIZE} />
          <Text.Body color={color} value={item.label} />
          {badge || expandable ? (
            <View style={styles.trailing}>
              {badge ? (
                <Badge
                  label={badge}
                  testID={`${item.testID}-badge`}
                  tone="warning"
                />
              ) : null}
              {expandable ? (
                <Icon
                  color={theme.colors.textSecondary}
                  name={expanded ? "chevron-up" : "chevron-down"}
                  size={CHEVRON_SIZE}
                />
              ) : null}
            </View>
          ) : null}
        </Touchable>
        {expanded ? item.children?.map(renderChild) : null}
      </View>
    );
  }

  return (
    <View style={styles.rail} testID={props.testID ?? "navigation-rail"}>
      <View style={styles.header}>
        <Text.Heading value={props.appName} />
        <Button.Primary
          fullWidth
          icon={"plus"}
          label={props.addLabel}
          onPress={props.onAddPress}
          testID={"navigation-rail-add"}
        />
      </View>
      {/* A short window (or many open sections) scrolls the items; the header and the profile stay in reach. */}
      <ScrollView showsVerticalScrollIndicator={false} style={styles.items}>
        {props.items.map(renderItem)}
      </ScrollView>
      <Touchable
        accessibilityLabel={props.profileLabel}
        accessibilityRole={"button"}
        onPress={props.onProfilePress}
        style={styles.row}
        testID={"navigation-rail-profile"}
      >
        <Icon
          color={theme.colors.textSecondary}
          name={"account-circle-outline"}
          size={ROW_ICON_SIZE}
        />
        <Text.Body value={props.profileLabel} />
      </Touchable>
    </View>
  );
}

export default NavigationRail;
