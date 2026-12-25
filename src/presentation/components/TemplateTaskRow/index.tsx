import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import Button from "@components/Button";
import Icon from "@components/Icon";
import RoomBadge from "@components/RoomBadge";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

import WeightPill from "../WeightPill";

export interface TemplateTaskRowProps {
  /** Accessibility label of the adjust button (phone) */
  adjustLabel?: string;
  /** The open "Adjust" panel, drawn under the row */
  adjustPanel?: ReactNode;
  adjustTestID?: string;
  adjustText?: string;
  checked: boolean;
  /** The phone row: a divider instead of a card, a 44 px hit area around the box and a pencil button for "Adjust" */
  compact?: boolean;
  /** The row cannot be ticked (a name the routine already has) */
  disabled?: boolean;
  includeLabel: string;
  name: string;
  onAdjust?: () => void;
  onToggle: () => void;
  open?: boolean;
  /** Spec 185 FR 25: the room the task goes to, under the summary (`dot` null = a room the routine's owner does not have yet) */
  room?: { dot: null | string; name: string; testID?: string };
  summary: string;
  testID: string;
  weightLabel?: string;
}

// Spec 184 (artboards "Web · Nova rotina: revisar" and "Celular · Nova rotina por modelo"): a task of a template. Web: a card of
// 1 px line (an unticked row: the page fill and the divider line), radius 14, padding 10/14, an inner row of min h44 and gap 12,
// a 24x24 box of radius 7 (ticked: accent with a 14 px white check, 3 stroke; unticked: 1.5 px line), the name 14/800 (unticked:
// 60% of the secondary text), the summary 12/600, the weight pill and an "Adjust" button h36 padding 0 12 radius 10 with a line.
// Phone: min h52 with a bottom divider, the box inside a 44x44 hit area (margin-left -10) and a 44x44 pencil button of radius 12.
const ROW = {
  box: { check: 14, radius: 7, side: 24, stroke: 1.5 },
  card: { gap: 10, padding: 10, paddingH: 14, radius: 14 },
  compact: { adjust: 44, adjustRadius: 12, hit: 44, minHeight: 52 },
  gap: 12,
  inner: { minHeight: 44 },
  offOpacity: 0.6,
};

function TemplateTaskRow(props: TemplateTaskRowProps) {
  const { colors } = useKitTheme();
  const { compact, testID } = props;
  const dim = !props.checked;
  const styles = StyleSheet.create({
    adjustCompact: {
      alignItems: "center",
      backgroundColor: colors.background,
      borderRadius: ROW.compact.adjustRadius,
      height: ROW.compact.adjust,
      justifyContent: "center",
      width: ROW.compact.adjust,
    },
    box: {
      alignItems: "center",
      backgroundColor: props.checked ? colors.accent : colors.surface,
      borderColor: colors.border,
      borderRadius: ROW.box.radius,
      borderWidth: props.checked ? 0 : ROW.box.stroke,
      height: ROW.box.side,
      justifyContent: "center",
      width: ROW.box.side,
    },
    hit: {
      alignItems: "center",
      height: ROW.compact.hit,
      justifyContent: "center",
      marginLeft: -10,
      width: ROW.compact.hit,
    },
    inner: {
      alignItems: "center",
      flexDirection: "row",
      gap: ROW.gap,
      minHeight: compact ? ROW.compact.minHeight : ROW.inner.minHeight,
    },
    room: { marginTop: 4 },
    root: compact
      ? {
          borderBottomColor: colors.border,
          borderBottomWidth: 1,
        }
      : {
          backgroundColor: dim ? colors.background : colors.surface,
          borderColor: colors.border,
          borderRadius: ROW.card.radius,
          borderWidth: 1,
          gap: ROW.card.gap,
          paddingHorizontal: ROW.card.paddingH,
          paddingVertical: ROW.card.padding,
        },
    texts: { flex: 1, minWidth: 0, opacity: dim ? ROW.offOpacity : 1 },
  });
  const check = (
    <View style={styles.box} testID={`${testID}-box`}>
      {props.checked ? (
        <Icon color={colors.onAccent} name="check-bold" size={ROW.box.check} />
      ) : null}
    </View>
  );

  return (
    <View style={styles.root}>
      <View style={styles.inner}>
        <Touchable
          accessibilityLabel={props.includeLabel}
          accessibilityRole="checkbox"
          checked={props.checked}
          disabled={props.disabled}
          focusRadius={ROW.box.radius}
          minTouchTarget={!!compact}
          onPress={props.onToggle}
          style={compact ? styles.hit : undefined}
          testID={testID}
        >
          {check}
        </Touchable>
        <View style={styles.texts}>
          <Text.Body
            size={14}
            testID={`${testID}-name`}
            value={props.name}
            weight="800"
          />
          <Text.Caption
            size={12}
            testID={`${testID}-summary`}
            tone="secondary"
            value={props.summary}
            weight="600"
          />
          {props.room ? (
            <View style={styles.room}>
              <RoomBadge
                color={props.room.dot}
                label={props.room.name}
                size="tagCompact"
                testID={props.room.testID}
              />
            </View>
          ) : null}
        </View>
        {props.weightLabel && !compact ? (
          <WeightPill label={props.weightLabel} testID={`${testID}-weight`} />
        ) : null}
        {props.onAdjust && !compact ? (
          <Button.Outline
            label={props.adjustText ?? ""}
            onPress={props.onAdjust}
            size="adjust"
            strong
            testID={props.adjustTestID}
          />
        ) : null}
        {props.onAdjust && compact ? (
          <Touchable
            accessibilityLabel={props.adjustLabel}
            accessibilityRole="button"
            expanded={props.open}
            focusRadius={ROW.compact.adjustRadius}
            minTouchTarget={false}
            onPress={props.onAdjust}
            style={styles.adjustCompact}
            testID={props.adjustTestID}
          >
            <Icon color={colors.textPrimary} name="pencil-outline" size={16} />
          </Touchable>
        ) : null}
      </View>
      {props.adjustPanel}
    </View>
  );
}

export default TemplateTaskRow;
