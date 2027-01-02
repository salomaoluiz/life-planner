import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface DayDetailAction {
  /** Distinguishes two actions with the same label (defaults to the label) */
  key?: string;
  /** `ink` is the dark filled button (Close, Mark done), `outline` the 1 px line one (Undo, Skip) */
  kind: "ink" | "outline";
  label: string;
  onPress: () => void;
  testID?: string;
}

export interface DayDetailPanelProps {
  actions: DayDetailAction[];
  /** Spec 190: what goes under the buttons (the comments of the day) */
  children?: React.ReactNode;
  /** The person who did it: the avatar of the info card on the sheet */
  doer?: null | { initial: string; name: string };
  /** Spec 185: quiet lines after the others (the note of the mark, "Done 3 days late" / "On time"), each with its own id */
  extras?: { testID?: string; text: string }[];
  /** The small line under the main one on the sheet; the web card appends it to the main line */
  inPlaceOf?: null | string;
  /** The web date line or the sheet kicker */
  kicker: string;
  /** The main line, then the quiet ones */
  lines: string[];
  /** Next to the buttons on the card, the footnote of the sheet */
  note?: null | string;
  testID?: string;
  title: string;
  titleTone: "expense" | "income" | "neutral" | "warning";
  /** `card` is the side card of the web (18/800 title, 44 px buttons), `sheet` the content of the phone sheet (22/800 title,
   * info card, 48 px buttons that share the row) */
  variant: "card" | "sheet";
}

const BUTTON_RADIUS = 12;

/** Spec 182 (artboards "Histórico da tarefa" and "Detalhe do dia (folha)"): the detail of one day. The same text and
 * actions in two shapes: the web side card and the content of the phone bottom sheet. */
function DayDetailPanel(props: DayDetailPanelProps) {
  const { colors } = useKitTheme();
  const sheet = props.variant === "sheet";
  const tone = {
    expense: colors.expense,
    income: colors.income,
    neutral: colors.textPrimary,
    warning: colors.warning,
  }[props.titleTone];
  const styles = StyleSheet.create({
    actions: { alignItems: "center", flexDirection: "row", gap: 8 },
    avatar: {
      alignItems: "center",
      backgroundColor: colors.accent,
      borderRadius: 15,
      height: 30,
      justifyContent: "center",
      width: 30,
    },
    button: {
      alignItems: "center",
      borderRadius: BUTTON_RADIUS,
      height: sheet ? 48 : 44,
      justifyContent: "center",
      paddingHorizontal: sheet ? 0 : 14,
      ...(sheet ? { flex: 1 } : {}),
    },
    buttonInk: { backgroundColor: colors.textPrimary },
    buttonOutline: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
    },
    head: { gap: sheet ? 2 : 8 },
    info: {
      backgroundColor: colors.background,
      borderRadius: 14,
      gap: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    infoRow: { alignItems: "center", flexDirection: "row", gap: 10 },
    infoText: { flex: 1 },
    root: { gap: sheet ? 14 : 8 },
  });
  const [main, ...rest] = props.lines;
  const extras = props.extras ?? [];
  const buttons = props.actions.map((action) => (
    <Touchable
      accessibilityLabel={action.label}
      accessibilityRole="button"
      focusRadius={BUTTON_RADIUS}
      key={action.key ?? action.label}
      minTouchTarget={false}
      onPress={action.onPress}
      style={[
        styles.button,
        action.kind === "ink" ? styles.buttonInk : styles.buttonOutline,
      ]}
      testID={action.testID}
    >
      <Text.Body
        color={action.kind === "ink" ? colors.surface : colors.textPrimary}
        size={sheet ? 15 : 14}
        value={action.label}
        weight="800"
      />
    </Touchable>
  ));

  if (!sheet) {
    return (
      <View style={styles.root} testID={props.testID}>
        <Text.Caption
          color={colors.textSecondary}
          size={13}
          value={props.kicker}
          weight="700"
        />
        <Text.Heading
          accessibilityRole="header"
          color={tone}
          size={18}
          testID={props.testID && `${props.testID}-title`}
          value={props.title}
          weight="800"
        />
        {main ? (
          <Text.Body
            size={14}
            testID={props.testID && `${props.testID}-line`}
            value={[main, props.inPlaceOf].filter(Boolean).join(" ")}
            weight="700"
          />
        ) : null}
        {rest.map((line, index) => (
          <Text.Caption
            color={colors.textSecondary}
            key={`${index}-${line}`}
            size={13}
            value={line}
            weight="600"
          />
        ))}
        {extras.map((extra) => (
          <Text.Caption
            color={colors.textSecondary}
            key={extra.text}
            size={13}
            testID={extra.testID}
            value={extra.text}
            weight="600"
          />
        ))}
        {props.actions.length > 0 ? (
          <View style={styles.actions}>
            {buttons}
            {props.note ? (
              <View style={styles.infoText}>
                <Text.Caption
                  color={colors.textSecondary}
                  size={12}
                  value={props.note}
                  weight="600"
                />
              </View>
            ) : null}
          </View>
        ) : null}
        {props.children}
      </View>
    );
  }

  return (
    <View style={styles.root} testID={props.testID}>
      <View style={styles.head}>
        <Text.Caption
          color={colors.textSecondary}
          size={13}
          value={props.kicker}
          weight="700"
        />
        <Text.Heading
          accessibilityRole="header"
          color={tone}
          size={22}
          testID={props.testID && `${props.testID}-title`}
          value={props.title}
          weight="800"
        />
      </View>
      <View style={styles.info}>
        {main ? (
          <View style={styles.infoRow}>
            {props.doer ? (
              <View style={styles.avatar}>
                <Text.Caption
                  color={colors.onAccent}
                  size={12}
                  value={props.doer.initial}
                  weight="800"
                />
              </View>
            ) : null}
            <View style={styles.infoText}>
              <Text.Body size={14} value={main} weight="800" />
              {props.inPlaceOf ? (
                <Text.Caption
                  color={colors.textSecondary}
                  size={12}
                  value={props.inPlaceOf}
                  weight="600"
                />
              ) : null}
            </View>
          </View>
        ) : null}
        {rest.map((line, index) => (
          <Text.Caption
            color={colors.textPrimary}
            key={`${index}-${line}`}
            size={13}
            value={line}
            weight="600"
          />
        ))}
        {extras.map((extra) => (
          <Text.Caption
            color={colors.textPrimary}
            key={extra.text}
            size={13}
            testID={extra.testID}
            value={extra.text}
            weight="600"
          />
        ))}
      </View>
      <View style={styles.actions}>{buttons}</View>
      {props.note ? (
        <Text.Caption
          color={colors.textSecondary}
          size={11}
          value={props.note}
          weight="600"
        />
      ) : null}
      {props.children}
    </View>
  );
}

export default DayDetailPanel;
