import { StyleSheet, View } from "react-native";

import Avatar from "@components/Avatar";
import Button from "@components/Button";
import Icon from "@components/Icon";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface RequestCardAction {
  accessibilityLabel?: string;
  disabled?: boolean;
  label: string;
  loading?: boolean;
  onPress: () => void;
  testID?: string;
}

export interface RequestCardProps {
  accept: RequestCardAction;
  avatarName: string;
  /** The two sides of a swap, "You take: ..." then "<name> takes: ..."; chips on the wide layout, stacked lines on the phone */
  chips?: [string, string];
  /** Phone: column layout, radius 12, padding 12, gap 8, avatar 32, buttons `flex: 1` (spec 177) */
  compact?: boolean;
  expires?: string;
  meta?: string;
  note?: string;
  photoUrl?: string;
  refuse: RequestCardAction;
  testID?: string;
  title: string;
}

const AVATAR_WIDE = 36;
const AVATAR_COMPACT = 32;

// Spec 177: one incoming request of the "Requests for you" block: who asks, what, the note, when it expires and the two
// answers. Row layout on the wide screens, column layout on the phone (artboards "Hoje com pedidos").
function RequestCard(props: RequestCardProps) {
  const { colors, spacing } = useKitTheme();
  const compact = !!props.compact;
  const avatarSize = compact ? AVATAR_COMPACT : AVATAR_WIDE;
  const styles = StyleSheet.create({
    actions: { flexDirection: "row", gap: spacing.xs },
    avatar: { flexShrink: 0 },
    body: { flex: 1, gap: props.chips && !compact ? 6 : 3, minWidth: 0 },
    chip: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 10,
      borderWidth: 1,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    chips: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.xs,
    },
    root: {
      alignItems: compact ? "stretch" : "center",
      backgroundColor: colors.background,
      borderRadius: compact ? 12 : 14,
      flexDirection: compact ? "column" : "row",
      gap: compact ? spacing.xs : spacing.sm,
      paddingHorizontal: compact ? spacing.sm : 14,
      paddingVertical: spacing.sm,
    },
    top: { alignItems: "flex-start", flexDirection: "row", gap: 10 },
  });
  const [mine, theirs] = props.chips ?? [];
  const body = (
    <View style={styles.body}>
      <Text.BodyStrong
        size={14}
        testID={props.testID && `${props.testID}-title`}
        value={props.title}
        weight="800"
      />
      {props.meta ? (
        <Text.Caption
          size={12}
          testID={props.testID && `${props.testID}-meta`}
          tone="secondary"
          value={props.meta}
          weight="700"
        />
      ) : null}
      {mine && theirs ? chipsOf(mine, theirs) : null}
      {props.note ? (
        <Text.Caption
          color={colors.textSecondary}
          size={13}
          testID={props.testID && `${props.testID}-note`}
          value={`“${props.note}”`}
          weight="600"
        />
      ) : null}
      {props.expires ? (
        <Text.Caption
          size={12}
          testID={props.testID && `${props.testID}-expires`}
          tone="warning"
          value={props.expires}
          weight="700"
        />
      ) : null}
    </View>
  );
  const avatar = (
    <View style={styles.avatar}>
      <Avatar
        diameter={avatarSize}
        name={props.avatarName}
        photoUrl={props.photoUrl}
        testID={props.testID && `${props.testID}-avatar`}
      />
    </View>
  );
  const refuse = actionOf(props.refuse, false);
  const accept = actionOf(props.accept, true);

  function chipsOf(first: string, second: string) {
    if (compact) {
      return (
        <>
          <Text.Caption
            color={colors.textPrimary}
            size={12}
            value={first}
            weight="700"
          />
          <Text.Caption
            color={colors.textPrimary}
            size={12}
            value={second}
            weight="700"
          />
        </>
      );
    }

    return (
      <View style={styles.chips}>
        <View style={styles.chip}>
          <Text.Caption
            color={colors.textPrimary}
            size={12}
            value={first}
            weight="700"
          />
        </View>
        <Icon color={colors.textSecondary} name="swap-horizontal" size={16} />
        <View style={styles.chip}>
          <Text.Caption
            color={colors.textPrimary}
            size={12}
            value={second}
            weight="700"
          />
        </View>
      </View>
    );
  }

  function actionOf(action: RequestCardAction, primary: boolean) {
    const Component = primary ? Button.Primary : Button.Outline;

    return (
      <Component
        accessibilityLabel={action.accessibilityLabel}
        disabled={action.disabled}
        label={action.label}
        loading={action.loading}
        onPress={action.onPress}
        size="sm"
        strong
        style={compact ? { flex: 1 } : undefined}
        testID={action.testID}
      />
    );
  }

  if (compact) {
    return (
      <View style={styles.root} testID={props.testID}>
        <View style={styles.top}>
          {avatar}
          {body}
        </View>
        <View style={styles.actions}>
          {refuse}
          {accept}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root} testID={props.testID}>
      {avatar}
      {body}
      {refuse}
      {accept}
    </View>
  );
}

export default RequestCard;
