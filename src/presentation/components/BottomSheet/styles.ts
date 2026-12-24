import { StyleSheet, ViewStyle } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";
import { isWeb } from "@utils/platform";

const FOOTER_BUTTON_MIN_WIDTH = 200;
const GRABBER = { height: 4, width: 40 };
// Spec 177 (artboards "Pedir troca"): the request frame, radius 24, header 24x32x18 with a line, body 28x32, footer
// 18x32x24 on the wide dialog; grabber 40x5 radius 3, padding 12x16x20, gap 16 on the phone sheet.
const REQUEST = {
  body: { horizontal: 32, vertical: 28 },
  footer: { bottom: 24, horizontal: 32, top: 18 },
  grabber: { height: 5, radius: 3, top: 12 },
  header: { bottom: 18, horizontal: 32, top: 24 },
  radius: 24,
};

// Spec 180 (artboards "Avisos desta rotina", web and sheet): radius 22; the dialog has padding 28x32 and gap 20, the
// phone sheet padding 10x16x24, gap 12 and a 40x4 grabber of radius 2.
const NOTICES = {
  body: { bottom: 28, horizontal: 32, top: 20 },
  grabber: { height: 4, radius: 2, top: 10 },
  header: { horizontal: 32, top: 28 },
  radius: 22,
  sheet: { bottom: 24, gap: 12, horizontal: 16, top: 12 },
};

// Spec 183 (artboard "Web · Ocorrências da pessoa"): the notices frame with a header of padding 20x28 and a line under it;
// the two columns of the body are drawn by the screen (the body has no padding of its own on the dialog).
const PERSON = { header: { horizontal: 28, vertical: 20 } };

function requestFooter(wide: boolean, borderColor: string): ViewStyle {
  return wide
    ? {
        alignItems: "center",
        borderTopColor: borderColor,
        borderTopWidth: 1,
        flexDirection: "row",
        paddingBottom: REQUEST.footer.bottom,
        paddingHorizontal: REQUEST.footer.horizontal,
        paddingTop: REQUEST.footer.top,
      }
    : { gap: 8, paddingBottom: 20, paddingHorizontal: 16, paddingTop: 0 };
}

function useStyles(
  wide: boolean,
  form: boolean,
  medium: boolean,
  wizard = false,
  fluid?: { height: number; width: number },
  paneHeight?: number,
  wideMaxWidth?: number,
  frame?: "notices" | "person" | "request",
) {
  const person = frame === "person";
  const notices = frame === "notices" || person;
  const request = frame === "request" || notices;
  const { colors, radius, sizes, spacing } = useKitTheme();
  const wideForm = wide && form;
  let maxWidth = sizes.formMaxWidth;
  if (wideForm) {
    maxWidth =
      wideMaxWidth ??
      (medium ? sizes.formDialogMaxWidthMedium : sizes.formDialogMaxWidth);
  }
  // Spec 047 FR 30: the import wizard is a wider form (about 1040 px on expanded).
  if (wideForm && wizard && !medium) {
    maxWidth = sizes.wizardDialogMaxWidth;
  }

  const fluidSheet = {
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    height: fluid?.height,
    paddingTop: spacing.xs,
    width: fluid?.width,
  } as const;
  const wideSheet = {
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderRadius: frameRadius(),
    height: paneHeight,
    maxHeight: "90%",
    maxWidth,
    // Outer breathing room: the close button never touches the dialog border.
    paddingTop: request ? 0 : spacing.xs,
    width: "100%",
  } as const;
  const compactSheet = {
    backgroundColor: colors.surface,
    borderTopLeftRadius: request ? frameRadius() : radius.sheet,
    borderTopRightRadius: request ? frameRadius() : radius.sheet,
    maxHeight: "90%",
  } as const;
  let sheetStyle: ViewStyle = compactSheet;

  if (fluid) {
    sheetStyle = fluidSheet;
  } else if (wide) {
    sheetStyle = wideSheet;
  }

  const defaultBody: ViewStyle = wideForm
    ? {
        gap: spacing.md,
        paddingHorizontal: spacing.xxl,
        paddingVertical: spacing.xl,
      }
    : { gap: spacing.md, padding: spacing.lg };
  const defaultFooter: ViewStyle = wideForm
    ? {
        alignItems: "center",
        borderTopColor: colors.border,
        borderTopWidth: 1,
        flexDirection: "row",
        paddingHorizontal: spacing.xxl,
        paddingVertical: spacing.lg,
      }
    : { gap: spacing.xs, padding: spacing.lg };

  const base = StyleSheet.create({
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.scrim,
    },
    body: request ? requestBody(wideForm) : defaultBody,
    // Spec 048: a fluid sheet is as tall as the window allows; the header and the footer never scroll.
    fluidBody: { flex: 1, minHeight: 0 },
    footer: request ? requestFooter(wideForm, colors.border) : defaultFooter,
    footerAction: request ? {} : { minWidth: FOOTER_BUTTON_MIN_WIDTH },
    // A fullWidth primary button is not stretched on a wide form.
    footerEnd: { flexDirection: "row", gap: request ? spacing.sm : spacing.md },
    grabber: request
      ? {
          alignSelf: "center",
          backgroundColor: colors.border,
          borderRadius: REQUEST.grabber.radius,
          height: REQUEST.grabber.height,
          marginTop: REQUEST.grabber.top,
          width: GRABBER.width,
        }
      : {
          alignSelf: "center",
          backgroundColor: colors.border,
          borderRadius: radius.full,
          height: GRABBER.height,
          marginVertical: spacing.xs,
          width: GRABBER.width,
        },
    grabberArea: { paddingVertical: request ? 0 : spacing.xs },
    header: request
      ? {
          alignItems: "flex-start",
          columnGap: spacing.sm,
          flexDirection: "row",
          justifyContent: "space-between",
          paddingHorizontal: spacing.md,
          paddingTop: spacing.md,
        }
      : {
          alignItems: "center",
          columnGap: spacing.sm,
          flexDirection: "row",
          justifyContent: "space-between",
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.sm,
        },
    headerForm: request
      ? {
          alignItems: "flex-start",
          borderBottomColor: colors.border,
          borderBottomWidth: 1,
          columnGap: spacing.sm,
          flexDirection: "row",
          justifyContent: "space-between",
          paddingBottom: REQUEST.header.bottom,
          paddingHorizontal: REQUEST.header.horizontal,
          paddingTop: REQUEST.header.top,
        }
      : {
          alignItems: "center",
          columnGap: spacing.sm,
          flexDirection: "row",
          justifyContent: "space-between",
          paddingLeft: spacing.xxl,
          paddingRight: spacing.lg,
          paddingTop: spacing.lg,
        },
    // Wide: the dialog keeps `spacing.xl` of air on both sides of a narrow window.
    overlay: wide
      ? { flex: 1, justifyContent: "center", paddingHorizontal: spacing.xl }
      : { flex: 1, justifyContent: "flex-end" },
    // react-native-web passes scrollbarColor through; RN's ViewStyle does not declare it.
    scroll: isWeb()
      ? ({ scrollbarColor: `${colors.border} transparent` } as ViewStyle)
      : {},
    sheet: sheetStyle,
    title: { flex: 1, gap: request ? spacing.xxs : 0 },
  });

  // The notices frame only replaces the body, the grabber and the two headers of the request frame.
  return notices ? { ...base, ...noticesStyles(wideForm) } : base;

  function frameRadius() {
    if (notices) {
      return NOTICES.radius;
    }

    return request ? REQUEST.radius : radius.lg;
  }

  function noticesStyles(wide: boolean) {
    return StyleSheet.create({
      body: wide
        ? {
            gap: 20,
            paddingBottom: NOTICES.body.bottom,
            paddingHorizontal: NOTICES.body.horizontal,
            paddingTop: NOTICES.body.top,
          }
        : {
            gap: NOTICES.sheet.gap,
            paddingBottom: NOTICES.sheet.bottom,
            paddingHorizontal: NOTICES.sheet.horizontal,
            paddingTop: NOTICES.sheet.top,
          },
      grabber: {
        alignSelf: "center",
        backgroundColor: colors.border,
        borderRadius: NOTICES.grabber.radius,
        height: NOTICES.grabber.height,
        marginTop: NOTICES.grabber.top,
        width: GRABBER.width,
      },
      header: {
        alignItems: "center",
        columnGap: spacing.sm,
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: NOTICES.sheet.horizontal,
        paddingTop: NOTICES.sheet.top,
      },
      headerForm: person
        ? {
            alignItems: "center",
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
            columnGap: 12,
            flexDirection: "row",
            justifyContent: "space-between",
            paddingHorizontal: PERSON.header.horizontal,
            paddingVertical: PERSON.header.vertical,
          }
        : {
            alignItems: "center",
            columnGap: 14,
            flexDirection: "row",
            justifyContent: "space-between",
            paddingHorizontal: NOTICES.header.horizontal,
            paddingTop: NOTICES.header.top,
          },
    });
  }

  function requestBody(wide: boolean): ViewStyle {
    return wide
      ? {
          gap: spacing.md,
          paddingHorizontal: REQUEST.body.horizontal,
          paddingVertical: REQUEST.body.vertical,
        }
      : { gap: spacing.md, padding: spacing.md };
  }
}

export default useStyles;
