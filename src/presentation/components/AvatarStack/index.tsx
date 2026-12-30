import { StyleSheet, View } from "react-native";

import Avatar from "@components/Avatar";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface AvatarStackPerson {
  name: string;
  photoUrl?: string;
}

export interface AvatarStackProps {
  /** Spoken for the whole stack: the names behind the circles */
  accessibilityLabel?: string;
  /** Spec 177: the exact diameter in px of the circles (26 on the web row, 24 on the phone row of Today) */
  diameter?: number;
  /** Circles drawn before "+N" (4 by default) */
  max?: number;
  people: AvatarStackPerson[];
  testID?: string;
}

const DEFAULT_MAX = 4;

// A row of small initial circles with a "+N" for the people that do not fit (spec 173: the assignees of a routine).
function AvatarStack(props: AvatarStackProps) {
  const { colors, radius, spacing } = useKitTheme();
  const max = props.max ?? DEFAULT_MAX;
  const shown = props.people.slice(0, max);
  const hidden = props.people.length - shown.length;
  const styles = StyleSheet.create({
    more: {
      alignItems: "center",
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.full,
      height: props.diameter ?? 28,
      justifyContent: "center",
      minWidth: props.diameter ?? 28,
      paddingHorizontal: spacing.xxs,
    },
    row: { alignItems: "center", flexDirection: "row", gap: spacing.xxs },
  });

  if (props.people.length === 0) {
    return null;
  }

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessible={!!props.accessibilityLabel}
      style={styles.row}
      testID={props.testID}
    >
      {shown.map((person, index) => (
        <Avatar
          diameter={props.diameter}
          key={`${person.name}-${index}`}
          name={person.name}
          photoUrl={person.photoUrl}
          size="xs"
          testID={props.testID && `${props.testID}-${index}`}
        />
      ))}
      {hidden > 0 ? (
        <View style={styles.more}>
          <Text.Caption
            testID={props.testID && `${props.testID}-more`}
            tone="secondary"
            value={`+${hidden}`}
          />
        </View>
      ) : null}
    </View>
  );
}

export default AvatarStack;
