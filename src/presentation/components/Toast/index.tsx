import { useEffect, useRef } from "react";
import { Pressable, Text as RNText, StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import { useKitTheme } from "@components/utils/useKitTheme";
import { getFontStyle } from "@presentation/theme/constants/typography";

export interface ToastProps {
  /** Label of the optional action; it shows only together with `onAction`. */
  actionLabel?: string;
  /** Testing id of the action button. */
  actionTestID?: string;
  /** Distance from the bottom of the parent. @default spacing.md */
  bottom?: number;
  /** @default 3000 */
  durationMs?: number;
  /** Leading icon; the default check marks a success, any other one is neutral. @default "check" */
  icon?: string;
  message: string;
  /** Makes the toast tappable: the action button calls it. */
  onAction?: () => void;
  onHide: () => void;
  /** A second action next to the first ("Desfazer" + "Validade", spec 117). */
  onSecondaryAction?: () => void;
  secondaryActionLabel?: string;
  secondaryActionTestID?: string;
  testID?: string;
  /** Spec 181: `home` is the dark toast of the Home card on web (no icon, radius 14, min 52 px, padding 0x8x0x18, gap 16, 14/700, action 44 px high with padding 0x14, radius 10, 14/800); `homeCompact` the phone one (full width, padding 0x6x0x16, gap 10, action padding 0x12) */
  variant?: "default" | "home" | "homeCompact";
  visible: boolean;
}

const DEFAULT_DURATION_MS = 3000;
const CHECK = 18;
const MAX_WIDTH = 420;
const HOME_FONT = 14;
const HOME_RADIUS = 14;
const HOME_MIN_HEIGHT = 52;
const HOME_ACTION_WEB = 14;
const HOME_ACTION_PHONE = 12;

// Short confirmation that hides by itself. The caller places it (it is absolute, inside a positioned parent).
function Toast(props: ToastProps) {
  const { colors, fontsLoaded, radius, spacing, typography } = useKitTheme();
  const home = props.variant === "home" || props.variant === "homeCompact";
  const phone = props.variant === "homeCompact";
  const onHideRef = useRef(props.onHide);
  onHideRef.current = props.onHide;
  const durationMs = props.durationMs ?? DEFAULT_DURATION_MS;

  useEffect(() => {
    if (!props.visible) {
      return;
    }
    const timer = setTimeout(() => onHideRef.current(), durationMs);

    return () => clearTimeout(timer);
  }, [props.visible, durationMs]);

  const homeText = {
    ...typography.body,
    fontSize: HOME_FONT,
    lineHeight: Math.round(HOME_FONT * 1.4),
  };
  const styles = StyleSheet.create({
    action: {
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: spacing.xs,
      ...(home
        ? {
            borderRadius: radius.sm,
            paddingHorizontal: phone ? HOME_ACTION_PHONE : HOME_ACTION_WEB,
          }
        : {}),
    },
    actionLabel: home
      ? {
          ...homeText,
          ...getFontStyle("800", fontsLoaded),
          color: colors.accentSoft,
        }
      : {
          ...typography.body,
          color: colors.surface,
          fontWeight: "600",
        },
    message: home
      ? {
          ...homeText,
          ...getFontStyle("700", fontsLoaded),
          color: colors.surface,
          flexShrink: 1,
          ...(phone ? { flex: 1 } : {}),
        }
      : { ...typography.body, color: colors.surface, flexShrink: 1 },
    root: {
      alignItems: "center",
      alignSelf: "center",
      backgroundColor: colors.textPrimary,
      borderRadius: radius.md,
      boxShadow: `0 8px 24px ${colors.scrim}`,
      flexDirection: "row",
      gap: spacing.xs,
      maxWidth: MAX_WIDTH,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      ...(home
        ? {
            borderRadius: HOME_RADIUS,
            gap: phone ? spacing.xs + 2 : spacing.md,
            minHeight: HOME_MIN_HEIGHT,
            paddingLeft: spacing.md + (phone ? 0 : 2),
            paddingRight: phone ? 6 : spacing.xs,
            paddingVertical: 0,
          }
        : {}),
      ...(phone ? { alignSelf: "stretch" as const, maxWidth: undefined } : {}),
    },
    wrapper: {
      bottom: props.bottom ?? spacing.md,
      left: spacing.md,
      position: "absolute",
      right: spacing.md,
    },
  });

  if (!props.visible) {
    return null;
  }

  return (
    <View
      pointerEvents={props.onAction ? "box-none" : "none"}
      style={styles.wrapper}
      testID={props.testID && `${props.testID}-wrapper`}
    >
      <View
        accessibilityLiveRegion="polite"
        role="status"
        style={styles.root}
        testID={props.testID}
      >
        {home ? null : (
          <Icon
            color={props.icon ? colors.surface : colors.income}
            name={props.icon ?? "check"}
            size={CHECK}
          />
        )}
        <RNText style={styles.message}>{props.message}</RNText>
        {props.onAction && props.actionLabel ? (
          <Pressable
            accessibilityRole={"button"}
            onPress={props.onAction}
            style={styles.action}
            testID={props.actionTestID}
          >
            <RNText style={styles.actionLabel}>{props.actionLabel}</RNText>
          </Pressable>
        ) : null}
        {props.onSecondaryAction && props.secondaryActionLabel ? (
          <Pressable
            accessibilityRole={"button"}
            onPress={props.onSecondaryAction}
            style={styles.action}
            testID={props.secondaryActionTestID}
          >
            <RNText style={styles.actionLabel}>
              {props.secondaryActionLabel}
            </RNText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export default Toast;
