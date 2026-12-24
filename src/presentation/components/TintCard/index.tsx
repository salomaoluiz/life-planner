import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface TintCardProps {
  /** The phone rule card: radius 16, padding 12x14, gap 4, title 13/800 (web: radius 18, padding 16x20, gap 6, 14/800) */
  compact?: boolean;
  /** An icon before the text (the info mark of the notice): the card becomes the notice (radius 14, padding 12x14, gap 10) */
  icon?: string;
  lines: string[];
  testID?: string;
  title: string;
}

const LINE_HEIGHT = 18;

/** Spec 182 (artboards "Histórico da tarefa" and "Agenda mudou"): the accent-soft cards of the history, "How we count" and
 * the schedule notice. The title is 14/800 (13/800 on the phone rule) in the accent text colour, the lines 12/600. */
function TintCard(props: TintCardProps) {
  const { colors } = useKitTheme();
  const notice = props.icon !== undefined;
  let exact = { gap: 6, horizontal: 20, radius: 18, title: 14, vertical: 16 };

  if (notice) {
    exact = { gap: 2, horizontal: 14, radius: 14, title: 14, vertical: 12 };
  } else if (props.compact) {
    exact = { gap: 4, horizontal: 14, radius: 16, title: 13, vertical: 12 };
  }

  const styles = StyleSheet.create({
    body: { flex: 1, gap: exact.gap },
    root: {
      alignItems: "flex-start",
      backgroundColor: colors.accentSoft,
      borderRadius: exact.radius,
      flexDirection: "row",
      gap: 10,
      paddingHorizontal: exact.horizontal,
      paddingVertical: exact.vertical,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      {notice ? (
        <View style={{ marginTop: 2 }}>
          <Icon color={colors.accentText} name={props.icon ?? ""} size={18} />
        </View>
      ) : null}
      <View style={styles.body}>
        <Text.Heading
          accessibilityRole="header"
          color={colors.accentText}
          size={exact.title}
          testID={props.testID && `${props.testID}-title`}
          value={props.title}
          weight="800"
        />
        {props.lines.map((line, index) => (
          <Text.Caption
            color={colors.textPrimary}
            key={`${index}-${line}`}
            lineHeight={LINE_HEIGHT}
            size={12}
            testID={props.testID && `${props.testID}-line-${index}`}
            value={line}
            weight="600"
          />
        ))}
      </View>
    </View>
  );
}

export default TintCard;
