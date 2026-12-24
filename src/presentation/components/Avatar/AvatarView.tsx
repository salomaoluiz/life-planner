import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import { getToneColors } from "@components/utils/tones";
import { useKitTheme } from "@components/utils/useKitTheme";

import { getAvatarTone } from "./getAvatarTone";

export interface AvatarViewProps {
  /** Spec 177: the exact diameter in px of a design that asks for one (24, 26, 32, 36); the initial is 11/800 up to 26,
   * 12/800 at 32, 13/800 from 36. Wins over `size`. */
  diameter?: number;
  /** Spec 183: the exact size of the initial in px (14 on the 36 px card avatar, 15 on the 40 px one); wins over the
   * size derived from `diameter` */
  initialSize?: number;
  name?: string;
  /** Spec 178: the gray neutral tone whatever the name (the "No fixed owner" row shows "·") */
  neutral?: boolean;
  pending?: boolean;
  photoUrl?: string;
  /** xs (28) is the assignee stack of a routine (spec 173) */
  size?: "lg" | "md" | "sm" | "xs";
  /** Spec 183: a solid disc in the tone colour with the initial on it (the person cards of the summary) instead of the
   * soft tone */
  solid?: "accent" | "income" | "warning";
  testID?: string;
}

const SIZES = { lg: 48, md: 44, sm: 36, xs: 28 };

function AvatarView(props: AvatarViewProps) {
  const { colors, radius, sizes } = useKitTheme();
  const [failed, setFailed] = useState(false);
  const { testID } = props;
  const name = props.name?.trim() ?? "";
  const initial = name ? Array.from(name)[0].toUpperCase() : "";
  const tone =
    getToneColors(colors)[
      name && !props.neutral ? getAvatarTone(name) : "neutral"
    ];
  const size = props.diameter ?? SIZES[props.size ?? "md"];
  const solid = props.solid ? getToneColors(colors)[props.solid] : undefined;
  const showPhoto = !!props.photoUrl && !failed && !props.pending;
  const styles = StyleSheet.create({
    image: { borderRadius: radius.full, height: size, width: size },
    root: {
      alignItems: "center",
      backgroundColor: props.pending
        ? colors.surface
        : (solid?.foreground ?? tone.background),
      borderColor: colors.border,
      borderRadius: radius.full,
      borderStyle: props.pending ? "dashed" : "solid",
      borderWidth: props.pending ? 1 : 0,
      height: size,
      justifyContent: "center",
      overflow: "hidden",
      width: size,
    },
  });
  let content = (
    <InitialText
      color={solid ? colors.onAccent : tone.foreground}
      diameter={props.diameter}
      initialSize={props.initialSize}
      small={props.size === "xs"}
      testID={testID && `${testID}-initial`}
      value={initial}
    />
  );

  if (showPhoto) {
    content = (
      <Image
        accessibilityIgnoresInvertColors
        onError={() => setFailed(true)}
        source={{ uri: props.photoUrl }}
        style={styles.image}
        testID={testID && `${testID}-image`}
      />
    );
  } else if (props.pending || !initial) {
    content = (
      <Icon
        color={tone.foreground}
        name={props.pending ? "email-outline" : "account-outline"}
        size={sizes.iconMd}
        testID={testID && `${testID}-icon`}
      />
    );
  }

  return (
    <View style={styles.root} testID={testID}>
      {content}
    </View>
  );
}

function initialSizeOf(diameter: number): number {
  if (diameter >= 36) {
    return 13;
  }

  return diameter >= 32 ? 12 : 11;
}

function InitialText(props: {
  color: string;
  diameter?: number;
  initialSize?: number;
  small: boolean;
  testID?: string;
  value: string;
}) {
  const Label = props.small ? Text.Caption : Text.BodyStrong;

  if (props.diameter !== undefined) {
    return (
      <Label
        color={props.color}
        size={props.initialSize ?? initialSizeOf(props.diameter)}
        testID={props.testID}
        value={props.value}
        weight="800"
      />
    );
  }

  return (
    <Label color={props.color} testID={props.testID} value={props.value} />
  );
}

export default AvatarView;
