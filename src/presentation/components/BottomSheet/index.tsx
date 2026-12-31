import { useEffect, useMemo, useRef } from "react";
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { IconButton } from "@components/Icon";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import useWindowSize from "@components/utils/useWindowSize";
import { isWeb } from "@utils/platform";

import { fluidSheetSize } from "./fluidSize";
import { SheetLayoutProvider } from "./SheetLayoutContext";
import useStyles, { SheetFrame } from "./styles";

export interface BottomSheetProps {
  children: React.ReactNode;
  closeLabel: string;
  footer?: React.ReactNode;
  /** Second action next to the footer: below it on compact, before it (to its left) on a wide form */
  footerSecondary?: React.ReactNode;
  footerStart?: React.ReactNode;
  /** Spec 177: `request` draws the frame of the request dialogs exactly (radius 24, header with a line, 22/800 title,
   * square close button, body and footer paddings; on the phone grabber 40x5, padding 12x16x20, title 20/800) */
  frame?: SheetFrame;
  /** Spec 180: `notices` draws the routine notices dialog exactly (radius 22, header without a line, 22/800 title, outlined
   * 44 px close button, body 20x32x28 with gap 20; on the phone grabber 40x4, padding 10x16x24, gap 12, 18/800 title and
   * no close button: the sheet closes by the backdrop or a swipe) */
  /** Spec 183: `person` is the notices frame with a header of padding 20x28 and a line under it, a 20/800 title and a 13/700
   * subtitle on the dialog; the body of the dialog has no padding (the views draw their columns) */
  /** Spec 184: `templates` is the request frame of the template dialogs (header 22x28 with a line, 22/800 title, 40 px close
   * button of radius 12, body without padding for the two columns, footer 16x28 with a line; on the phone a 40x4 grabber,
   * header 10x16x12, 19/800 title, no close button and a footer 12x16x24 with a line) */
  /** Spec 186: `markStock` is the ask dialog of a task that takes out of the stock (the `markDone` look, 820 wide) and `stockPick` the
   * small picker of the task form (560 wide); on the phone both are the sheet of `markDone` */
  /** Spec 187: `linkExpenses` is the dialog of "Link expenses" (1080 wide, radius 22, header 22x28 with a line, a 20/800 title with a
   * 13/600 subtitle and a 44 px outlined close button of radius 10, body 24x28, footer 18x28 with a line, the scrim of the expenses design);
   * on the phone a sheet of radius 22 22 0 0, a 40x4 grabber 10 px from the top, padding 0x16, gap 12, an 18/800 title, no close
   * button, max height 720 and a footer 12x16x24 with the primary button */
  /** Spec 185: `rooms` is the Rooms dialog (radius 22, padding 32, no line under the 22/800 header, a 40 px outlined close button of
   * radius 10), `markDone` the Mark done dialog (760 wide, radius 20, padding 28, 20/800 title, no close button, footer without a
   * line) and `maintenanceNew` the small picker sheet of the same look; on the phone all three are a sheet of radius 20 with a 40x4
   * grabber, padding 20x16x28, gap 14, an 18/800 title and the footer buttons side by side */
  headerTrailing?: React.ReactNode;
  /** Drawn before the title in the header, e.g. the tile of the routine a task belongs to (spec 173) */
  leading?: React.ReactNode;
  onClose: () => void;
  /** Wide `form` only: the sheet has a fixed height and each column of `FormColumns` scrolls on its own (spec 051) */
  paneScroll?: boolean;
  presentation?: "inline" | "modal";
  /** `wizard` is a `form` that is wider on expanded screens (the import wizard, spec 047); `fluid` grows with the
   *  window and its children scroll on their own (spec 048) */
  size?: "dialog" | "fluid" | "form" | "wizard";
  subtitle?: string;
  testID?: string;
  title: string;
  visible: boolean;
  /** Spec 184: wide `form` with `paneScroll` only: the dialog height in px (820, 740), clamped to the window */
  wideHeight?: number;
  /** Wide `form` only: overrides the default max width (720 on medium, 880 on expanded), e.g. 960 for the idea form (spec 164) */
  wideMaxWidth?: number;
}

// Visible sheets on web, oldest first; Esc closes the last one only.
const openSheets: symbol[] = [];
const PANE_HEIGHT_RATIO = 0.9;
const PANE_MAX_HEIGHT = 720;
const SLIDE_MS = 250;
const SLIDE_OFFSET = 600;
const SWIPE_CLOSE_DISTANCE = 80;

function BottomSheet(props: BottomSheetProps) {
  const { breakpoint, spacing } = useKitTheme();
  const wide = breakpoint !== "compact";
  const window = useWindowSize();
  const isForm =
    props.size === "form" || props.size === "wizard" || props.size === "fluid";
  const wideForm = wide && isForm;
  const person = props.frame === "person";
  const notices = props.frame === "notices" || person;
  const templates = props.frame === "templates";
  const request = props.frame === "request" || notices || templates;
  const rooms = props.frame === "rooms";
  const linkExpenses = props.frame === "linkExpenses";
  const plain =
    rooms ||
    linkExpenses ||
    props.frame === "markDone" ||
    props.frame === "markStock" ||
    props.frame === "maintenanceNew" ||
    props.frame === "stockPick";
  const fluid =
    wideForm && props.size === "fluid" ? fluidSheetSize(window) : undefined;
  const panes = wideForm && !fluid && !!props.paneScroll;
  const styles = useStyles(
    wide,
    isForm,
    breakpoint === "medium",
    props.size === "wizard" || props.size === "fluid",
    fluid,
    panes ? paneHeight() : undefined,
    props.wideMaxWidth,
    props.frame,
  );
  function paneHeight() {
    if (props.wideHeight !== undefined) {
      return Math.min(props.wideHeight, window.height - 2 * spacing.xl);
    }

    return Math.min(window.height * PANE_HEIGHT_RATIO, PANE_MAX_HEIGHT);
  }

  const layout = useMemo(
    () => ({
      columns: wideForm ? (2 as const) : (1 as const),
      fluid: !!fluid || panes,
    }),
    [wideForm, fluid, panes],
  );
  const offset = useSharedValue(wide ? 0 : SLIDE_OFFSET);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }));
  const onCloseRef = useRef(props.onClose);
  onCloseRef.current = props.onClose;
  const { testID } = props;

  useEffect(() => {
    if (!props.visible || wide) {
      return;
    }
    offset.value = SLIDE_OFFSET;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      offset.value = withTiming(0, { duration: reduce ? 0 : SLIDE_MS });
    });
  }, [props.visible, wide, offset]);

  useEffect(() => {
    if (!props.visible || !isWeb() || typeof document === "undefined") {
      return;
    }
    const token = Symbol("sheet");
    openSheets.push(token);
    function onKeyDown(event: KeyboardEvent) {
      // Only the top-most sheet reacts, so Esc on a nested picker leaves the form open.
      if (
        event.key === "Escape" &&
        openSheets[openSheets.length - 1] === token
      ) {
        onCloseRef.current();
      }
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      openSheets.splice(openSheets.indexOf(token), 1);
    };
  }, [props.visible]);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderRelease: (_event, gesture) => {
        if (gesture.dy > SWIPE_CLOSE_DISTANCE) {
          onCloseRef.current();
        }
      },
      onStartShouldSetPanResponder: () => true,
    }),
  ).current;

  if (!props.visible) {
    return null;
  }

  function titleSize() {
    if (plain) {
      if (!wideForm) {
        return 18;
      }

      return rooms ? 22 : 20;
    }

    if (templates) {
      return wideForm ? 22 : 19;
    }

    if (wideForm) {
      return person ? 20 : 22;
    }

    return notices ? 18 : 20;
  }

  function subtitleStyle() {
    if (plain) {
      // The phone Mark done sheet names the task in 14/700 under the title (artboard "Celular · Manutenção").
      if (!wideForm && !rooms) {
        return { size: 14, weight: "700" as const };
      }

      return { size: wideForm ? 13 : 12, weight: "600" as const };
    }

    if (templates) {
      return { size: 13, weight: "600" as const };
    }

    if (notices) {
      return {
        size: wideForm ? 13 : 12,
        weight: person && wideForm ? ("700" as const) : ("600" as const),
      };
    }

    return { size: 13, weight: "700" as const };
  }

  // The close button; the notices sheet on the phone has none (it closes by the backdrop or a swipe) and shows its own
  // trailing switch instead.
  function renderHeaderEnd() {
    if ((notices || templates) && !wideForm) {
      return props.headerTrailing;
    }

    // Spec 187: the link dialog has a 44 px outlined close button of radius 10; the phone sheet has none.
    if (linkExpenses && wideForm) {
      return (
        <IconButton
          accessibilityLabel={props.closeLabel}
          cornerRadius={10}
          diameter={44}
          name="close"
          onPress={props.onClose}
          size={18}
          testID={testID && `${testID}-close`}
          variant="outlined"
        />
      );
    }

    // Spec 185: the Mark done and picker sheets have no close button (Cancel, the backdrop and Esc close them).
    if (plain && !rooms) {
      return props.headerTrailing;
    }

    if (rooms && wideForm) {
      return (
        <IconButton
          accessibilityLabel={props.closeLabel}
          cornerRadius={10}
          diameter={40}
          name="close"
          onPress={props.onClose}
          size={16}
          testID={testID && `${testID}-close`}
          variant="outlined"
        />
      );
    }

    return (
      <IconButton
        accessibilityLabel={props.closeLabel}
        {...(request && wideForm ? { cornerRadius: 12 } : {})}
        {...(templates ? { diameter: 40, size: 18 } : {})}
        name="close"
        onPress={props.onClose}
        testID={testID && `${testID}-close`}
        variant={closeVariant()}
      />
    );
  }

  function closeVariant() {
    if (!(request && wideForm)) {
      return "plain" as const;
    }

    return notices && !templates ? ("outlined" as const) : ("soft" as const);
  }

  function renderFooter() {
    if (!wideForm || !(props.footer || props.footerStart)) {
      return props.footer ? (
        <View style={styles.footer} testID={testID && `${testID}-footer`}>
          {plain ? (
            <View style={styles.footerAction}>{props.footer}</View>
          ) : (
            props.footer
          )}
          {plain && props.footerSecondary ? (
            <View style={styles.footerAction}>{props.footerSecondary}</View>
          ) : (
            props.footerSecondary
          )}
        </View>
      ) : null;
    }

    return (
      <View
        style={[
          styles.footer,
          { justifyContent: props.footerStart ? "space-between" : "flex-end" },
        ]}
        testID={testID && `${testID}-footer`}
      >
        {props.footerStart}
        <View style={styles.footerEnd}>
          {props.footerSecondary && (
            <View style={styles.footerAction}>{props.footerSecondary}</View>
          )}
          <View style={styles.footerAction}>{props.footer}</View>
        </View>
      </View>
    );
  }

  const content = (
    <SheetLayoutProvider value={layout}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.overlay}
      >
        <Pressable
          accessibilityLabel={props.closeLabel}
          accessibilityRole="button"
          onPress={props.onClose}
          style={styles.backdrop}
          testID={testID && `${testID}-backdrop`}
        />
        <Animated.View style={[styles.sheet, animatedStyle]} testID={testID}>
          {wide ? null : (
            <View
              {...pan.panHandlers}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={styles.grabberArea}
              testID={testID && `${testID}-grabber`}
            >
              <View style={styles.grabber} />
            </View>
          )}
          <View style={wideForm ? styles.headerForm : styles.header}>
            {props.leading}
            <View style={styles.title}>
              <Text.Heading
                accessibilityRole="header"
                numberOfLines={request || plain ? 2 : 1}
                {...(request || plain
                  ? { size: titleSize(), weight: "800" as const }
                  : {})}
                testID={testID && `${testID}-title`}
                value={props.title}
              />
              {props.subtitle ? (
                <Text.Caption
                  numberOfLines={request || plain ? 2 : 1}
                  {...(request || plain ? subtitleStyle() : {})}
                  testID={testID && `${testID}-subtitle`}
                  value={props.subtitle}
                />
              ) : null}
            </View>
            {renderHeaderEnd()}
          </View>
          {fluid || panes ? (
            <View style={styles.fluidBody} testID={testID && `${testID}-body`}>
              {props.children}
            </View>
          ) : (
            <ScrollView
              contentContainerStyle={styles.body}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              style={styles.scroll}
              testID={testID && `${testID}-body`}
            >
              {props.children}
              {wideForm ? null : props.footerStart}
            </ScrollView>
          )}
          {renderFooter()}
        </Animated.View>
      </KeyboardAvoidingView>
    </SheetLayoutProvider>
  );

  if (props.presentation === "inline") {
    return <View style={styles.backdrop}>{content}</View>;
  }

  return (
    <Modal
      animationType="none"
      onRequestClose={props.onClose}
      transparent
      visible
    >
      {content}
    </Modal>
  );
}

export default BottomSheet;
