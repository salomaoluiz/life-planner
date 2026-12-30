import { StyleSheet, View } from "react-native";

import Avatar from "@components/Avatar";
import Button from "@components/Button";
import { parseColor } from "@components/IconTile/contrast";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import toRgba from "@presentation/theme/constants/utils/rgba";

export interface AlertCardAction {
  label: string;
  onPress: () => void;
  testID?: string;
}

export interface AlertCardEntry {
  actions: AlertCardAction[];
  key: string;
  /** "Sam did not do the last 3 times" */
  line: string;
  /** The name behind the avatar */
  name: string;
  /** "Take out the trash · Missed on Wed 16, Fri 18 and Mon 21" */
  sub: string;
  testID?: string;
}

export interface AlertCardProps {
  /** Phone: radius 16, padding 12x14, avatar 30, the actions are text links; wide: radius 18, padding 16x18, avatar 32, buttons */
  compact?: boolean;
  entries: AlertCardEntry[];
  /** The rule line under the entries (wide only, 12/600) */
  footnote?: string;
  testID?: string;
  /** The heading (wide only, 15/800) */
  title?: string;
}

const BORDER_OPACITY = 0.3;

// Spec 179 (artboards "Atrasadas"): the warning card of the turn alerts: the soft warning fill with a soft line, an
// avatar, the line, the sub line and the actions.
function AlertCard(props: AlertCardProps) {
  const { colors } = useKitTheme();
  const compact = !!props.compact;
  const warning = parseColor(colors.warning);
  const styles = StyleSheet.create({
    actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    body: { flex: 1, gap: 2 },
    entry: { alignItems: "flex-start", flexDirection: "row", gap: 10 },
    group: { gap: 10 },
    link: { paddingTop: 4 },
    root: {
      backgroundColor: colors.warningSoft,
      borderColor: warning ? toRgba(warning, BORDER_OPACITY) : colors.border,
      borderRadius: compact ? 16 : 18,
      borderWidth: 1,
      gap: 10,
      paddingHorizontal: compact ? 14 : 18,
      paddingVertical: compact ? 12 : 16,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      {props.title && !compact ? (
        <Text.Heading
          accessibilityRole="header"
          color={colors.warning}
          size={15}
          value={props.title}
          weight="800"
        />
      ) : null}
      {props.entries.map((entry) => (
        <View key={entry.key} style={styles.group} testID={entry.testID}>
          <View style={styles.entry}>
            <Avatar diameter={compact ? 30 : 32} name={entry.name} />
            <View style={styles.body}>
              <Text.BodyStrong size={14} value={entry.line} weight="800" />
              <Text.Caption
                color={colors.textSecondary}
                size={compact ? 12 : 13}
                value={entry.sub}
                weight="600"
              />
              {compact
                ? entry.actions.map((action) => (
                    <Touchable
                      accessibilityRole="link"
                      key={action.label}
                      minTouchTarget={false}
                      onPress={action.onPress}
                      style={styles.link}
                      testID={action.testID}
                    >
                      <Text.Caption
                        color={colors.warning}
                        size={13}
                        value={action.label}
                        weight="800"
                      />
                    </Touchable>
                  ))
                : null}
            </View>
          </View>
          {compact ? null : (
            <View style={styles.actions}>
              {entry.actions.map((action) => (
                <Button.Outline
                  key={action.label}
                  label={action.label}
                  onPress={action.onPress}
                  size="slim"
                  strong
                  testID={action.testID}
                />
              ))}
            </View>
          )}
        </View>
      ))}
      {props.footnote && !compact ? (
        <Text.Caption
          color={colors.textSecondary}
          size={12}
          value={props.footnote}
          weight="600"
        />
      ) : null}
    </View>
  );
}

export default AlertCard;
