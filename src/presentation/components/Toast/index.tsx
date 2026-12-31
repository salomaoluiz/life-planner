import { useEffect, useRef } from "react";
import {
  Pressable,
  Text as RNText,
  StyleSheet,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

import Icon from "@components/Icon";
import { useKitTheme } from "@components/utils/useKitTheme";
import { stockPalette } from "@presentation/constants/stockAppearance";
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
  /** Spec 186: a second line under the message (12/600, the quiet text of the dark toast): what happened to the stock */
  hint?: string;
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
  /** Spec 181: `home` is the dark toast of the Home card on web (no icon, radius 14, min 52 px, padding 0x8x0x18, gap 16, 14/700, action 44 px high with padding 0x14, radius 10, 14/800); `homeCompact` the phone one (full width, padding 0x6x0x16, gap 10, action padding 0x12). Spec 186: `stock` is the toast of a mark that took out of the stock (no icon, radius 14, min width 520, max 760, padding 14x18, gap 16, 14/800 title, 12/600 hint, action 38 px high with padding 0x14, radius 10, a 1 px line); `stockCompact` the phone one (full width, padding 12x14, gap 10, 13/700 text, action 40 px high with padding 0x12) */
  variant?: "default" | "home" | "homeCompact" | "stock" | "stockCompact";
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
const STOCK = {
  phone: { action: 40, font: 13, gap: 10, paddingH: 14, paddingV: 12 },
  web: {
    action: 38,
    font: 14,
    gap: 16,
    maxWidth: 760,
    minWidth: 520,
    paddingH: 18,
    paddingV: 14,
  },
};

// Short confirmation that hides by itself. The caller places it (it is absolute, inside a positioned parent).
function Toast(props: ToastProps) {
  const { colors, fontsLoaded, isDark, radius, spacing, typography } =
    useKitTheme();
  const stock = props.variant === "stock" || props.variant === "stockCompact";
  const stockPhone = props.variant === "stockCompact";
  const stockSize = stockPhone ? STOCK.phone : STOCK.web;
  const palette = stockPalette(isDark);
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
  const stockText = {
    ...typography.body,
    fontSize: stockSize.font,
    lineHeight: Math.round(stockSize.font * 1.4),
  };
  let actionLabel: TextStyle = {
    ...typography.body,
    color: colors.surface,
    fontWeight: "600",
  };
  let message: TextStyle = {
    ...typography.body,
    color: colors.surface,
    flexShrink: 1,
  };

  if (home) {
    actionLabel = {
      ...homeText,
      ...getFontStyle("800", fontsLoaded),
      color: colors.accentSoft,
    };
    message = {
      ...homeText,
      ...getFontStyle("700", fontsLoaded),
      color: colors.surface,
      flexShrink: 1,
      ...(phone ? { flex: 1 } : {}),
    };
  }

  if (stock) {
    actionLabel = {
      ...stockText,
      ...getFontStyle("800", fontsLoaded),
      color: colors.surface,
    };
    message = {
      ...stockText,
      ...getFontStyle(stockPhone ? "700" : "800", fontsLoaded),
      color: colors.surface,
    };
  }

  const stockRoot: ViewStyle = stock
    ? {
        borderRadius: 14,
        gap: stockSize.gap,
        paddingHorizontal: stockSize.paddingH,
        paddingVertical: stockSize.paddingV,
        ...(stockPhone
          ? { alignSelf: "stretch", maxWidth: undefined }
          : { maxWidth: STOCK.web.maxWidth, minWidth: STOCK.web.minWidth }),
      }
    : {};
  const styles = StyleSheet.create({
    action: {
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: spacing.xs,
      ...(stock
        ? {
            borderColor: palette.toastActionBorder,
            borderRadius: 10,
            borderWidth: 1,
            height: stockSize.action,
            minHeight: stockSize.action,
            paddingHorizontal: stockPhone ? 12 : 14,
          }
        : {}),
      ...(home
        ? {
            borderRadius: radius.sm,
            paddingHorizontal: phone ? HOME_ACTION_PHONE : HOME_ACTION_WEB,
          }
        : {}),
    },
    actionLabel,
    hint: {
      ...typography.body,
      ...getFontStyle("600", fontsLoaded),
      color: palette.toastHint,
      fontSize: 12,
      lineHeight: Math.round(12 * 1.4),
    },
    message,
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
      ...stockRoot,
      ...(phone ? { alignSelf: "stretch" as const, maxWidth: undefined } : {}),
    },
    texts: { flex: 1, flexShrink: 1, gap: 3 },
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
        {home || stock ? null : (
          <Icon
            color={props.icon ? colors.surface : colors.income}
            name={props.icon ?? "check"}
            size={CHECK}
          />
        )}
        {props.hint ? (
          <View style={styles.texts}>
            <RNText style={styles.message}>{props.message}</RNText>
            <RNText
              style={styles.hint}
              testID={props.testID && `${props.testID}-hint`}
            >
              {props.hint}
            </RNText>
          </View>
        ) : (
          <RNText style={styles.message}>{props.message}</RNText>
        )}
        {props.onAction && props.actionLabel ? (
          <Pressable
            accessibilityRole={"button"}
            hitSlop={stock ? { bottom: 3, top: 3 } : undefined}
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
