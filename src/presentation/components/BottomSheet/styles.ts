import { StyleSheet, ViewStyle } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";
import { expensePalette } from "@presentation/constants/expenseAppearance";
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

// Spec 184 (artboards "Web · Nova rotina", "Web · Salvar como modelo", "Web · Adicionar tarefas de um modelo" and "Celular ·
// Nova rotina por modelo"): the request frame with a header of padding 22x28 and a line, a body without padding on the dialog
// (the screens draw their two columns), a footer of padding 16x28 with a line and a gap of 12; the phone sheet has a 40x4
// grabber 8 px from the top, a header of padding 10x16x12 with gap 10, a body of padding 0x16x16 with gap 10 and a footer of
// padding 12x16x24 with a line.
const TEMPLATES = {
  body: { bottom: 16, gap: 10, horizontal: 16 },
  footer: { gap: 12, horizontal: 28, vertical: 16 },
  grabberTop: 8,
  header: { gap: 12, horizontal: 28, vertical: 22 },
  sheetFooter: { bottom: 24, horizontal: 16, top: 12 },
  sheetHeader: { bottom: 12, gap: 10, horizontal: 16, top: 10 },
};

export type SheetFrame =
  | "linkExpenses"
  | "maintenanceNew"
  | "markDone"
  | "markStock"
  | "notices"
  | "person"
  | "request"
  | "rooms"
  | "stockPick"
  | "templates";

// Spec 185 (artboards "Web · Cômodos", "Marcar feita" web and sheet): the Rooms dialog has radius 22, padding 32 and a gap of 22
// between its header and its columns, no line under the header; the Mark done dialog is 760 wide with radius 20, padding 28 and a
// gap of 20, its footer has no line. The phone sheet has radius 20, a 40x4 grabber 20 px from the top, padding 16 and a gap of 14,
// the footer buttons side by side with the bottom padding 28.
const DIALOG_FRAMES = {
  maintenanceNew: { gap: 20, padding: 28, radius: 20, width: 760 },
  markDone: { gap: 20, padding: 28, radius: 20, width: 760 },
  // Spec 186 (artboards "Web · Marcar feita com estoque", the 820 ask dialog): the same look as Mark done, 820 wide; the item
  // picker of the task form is the small sheet of the same look.
  markStock: { gap: 20, padding: 28, radius: 20, width: 820 },
  rooms: { gap: 22, padding: 32, radius: 22, width: 1040 },
  stockPick: { gap: 20, padding: 28, radius: 20, width: 560 },
};
const DIALOG_SHEET = { bottom: 28, gap: 14, grabberTop: 20, horizontal: 16 };
// Spec 186 (artboards "Celular · Hoje" sheet, "Celular · Tarefa"): the ask sheet and the picker have a 40x4 grabber 12 px from the
// top, padding 0x16x24, a gap of 12 and the buttons stacked (the primary 48 px, Cancel 44 px).
const STOCK_SHEET = { bottom: 24, gap: 12, grabberTop: 12, horizontal: 16 };

// Spec 187 (artboards "Web · Rotina Gastos" modal, "Celular · Gastos" sheet): the link dialog is 1080 wide with radius 22, a header of
// padding 22x28 with a line and a gap of 12, a body of padding 24x28 and a footer of padding 18x28 with a line and a gap of 10; the
// phone sheet has radius 22 22 0 0, a 40x4 grabber 10 px from the top, a gap of 12, a max height of 720 and a footer 12x16x24.
const LINK_EXPENSES = {
  body: { horizontal: 28, vertical: 24 },
  footer: { gap: 10, horizontal: 28, vertical: 18 },
  header: { gap: 12, horizontal: 28, vertical: 22 },
  radius: 22,
  sheet: {
    bottom: 24,
    gap: 12,
    grabberTop: 10,
    horizontal: 16,
    maxHeight: 720,
  },
  width: 1080,
};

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
  frame?: SheetFrame,
) {
  const dialog =
    frame === "rooms" ||
    frame === "markDone" ||
    frame === "markStock" ||
    frame === "maintenanceNew" ||
    frame === "stockPick"
      ? DIALOG_FRAMES[frame]
      : undefined;
  const templates = frame === "templates";
  const link = frame === "linkExpenses";
  const person = frame === "person";
  const notices = frame === "notices" || person;
  const request = frame === "request" || notices || templates;
  const { colors, isDark, radius, sizes, spacing } = useKitTheme();
  const wideForm = wide && form;
  let maxWidth = sizes.formMaxWidth;
  if (wideForm) {
    maxWidth =
      wideMaxWidth ??
      dialog?.width ??
      (link ? LINK_EXPENSES.width : undefined) ??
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
    paddingTop: request || dialog || link ? 0 : spacing.xs,
    width: "100%",
  } as const;
  const compactSheet = {
    backgroundColor: colors.surface,
    borderTopLeftRadius:
      request || dialog || link ? frameRadius() : radius.sheet,
    borderTopRightRadius:
      request || dialog || link ? frameRadius() : radius.sheet,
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
  if (dialog) {
    return { ...base, ...dialogStyles(dialog, wideForm) };
  }

  if (templates) {
    return { ...base, ...templatesStyles(wideForm) };
  }

  if (link) {
    return { ...base, ...linkExpensesStyles(wideForm) };
  }

  return notices ? { ...base, ...noticesStyles(wideForm) } : base;

  function templatesStyles(wide: boolean) {
    return StyleSheet.create({
      body: wide
        ? { gap: 0 }
        : {
            gap: TEMPLATES.body.gap,
            paddingBottom: TEMPLATES.body.bottom,
            paddingHorizontal: TEMPLATES.body.horizontal,
          },
      footer: wide
        ? {
            alignItems: "center",
            borderTopColor: colors.border,
            borderTopWidth: 1,
            flexDirection: "row",
            paddingHorizontal: TEMPLATES.footer.horizontal,
            paddingVertical: TEMPLATES.footer.vertical,
          }
        : {
            borderTopColor: colors.border,
            borderTopWidth: 1,
            gap: spacing.xs,
            paddingBottom: TEMPLATES.sheetFooter.bottom,
            paddingHorizontal: TEMPLATES.sheetFooter.horizontal,
            paddingTop: TEMPLATES.sheetFooter.top,
          },
      footerEnd: { flexDirection: "row", gap: TEMPLATES.footer.gap },
      grabber: {
        alignSelf: "center",
        backgroundColor: colors.border,
        borderRadius: NOTICES.grabber.radius,
        height: NOTICES.grabber.height,
        marginTop: TEMPLATES.grabberTop,
        width: GRABBER.width,
      },
      header: {
        alignItems: "center",
        columnGap: TEMPLATES.sheetHeader.gap,
        flexDirection: "row",
        justifyContent: "space-between",
        paddingBottom: TEMPLATES.sheetHeader.bottom,
        paddingHorizontal: TEMPLATES.sheetHeader.horizontal,
        paddingTop: TEMPLATES.sheetHeader.top,
      },
      headerForm: {
        alignItems: "center",
        borderBottomColor: colors.border,
        borderBottomWidth: 1,
        columnGap: TEMPLATES.header.gap,
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: TEMPLATES.header.horizontal,
        paddingVertical: TEMPLATES.header.vertical,
      },
    });
  }

  function dialogStyles(
    frameStyle: (typeof DIALOG_FRAMES)[keyof typeof DIALOG_FRAMES],
    wide: boolean,
  ) {
    const { gap, padding } = frameStyle;
    const phone =
      frame === "markStock" || frame === "stockPick"
        ? STOCK_SHEET
        : DIALOG_SHEET;

    return StyleSheet.create({
      body: wide
        ? {
            gap,
            paddingBottom: frame === "rooms" ? padding : 0,
            paddingHorizontal: padding,
            paddingTop: gap,
          }
        : {
            gap: phone.gap,
            paddingBottom: phone.gap,
            paddingHorizontal: phone.horizontal,
            paddingTop: phone.gap,
          },
      footer: wide
        ? {
            alignItems: "center",
            flexDirection: "row",
            paddingBottom: padding,
            paddingHorizontal: padding,
            paddingTop: gap,
          }
        : {
            flexDirection: phone === STOCK_SHEET ? "column" : "row-reverse",
            gap: phone === STOCK_SHEET ? 12 : 10,
            paddingBottom: phone.bottom,
            paddingHorizontal: phone.horizontal,
          },
      footerAction: wide || phone === STOCK_SHEET ? {} : { flex: 1 },
      footerEnd: { flexDirection: "row", gap: 10 },
      grabber: {
        alignSelf: "center",
        backgroundColor: colors.border,
        borderRadius: NOTICES.grabber.radius,
        height: GRABBER.height,
        marginTop: phone.grabberTop,
        width: GRABBER.width,
      },
      grabberArea: { paddingVertical: 0 },
      header: {
        alignItems: "center",
        columnGap: spacing.sm,
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: phone.horizontal,
        paddingTop: phone.gap,
      },
      headerForm: {
        alignItems: "center",
        columnGap: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: padding,
        paddingTop: padding,
      },
    });
  }

  function linkExpensesStyles(wide: boolean) {
    const { footer, header, sheet } = LINK_EXPENSES;

    return StyleSheet.create({
      backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: expensePalette(isDark).overlay,
      },
      body: wide
        ? {
            gap: 0,
            paddingHorizontal: LINK_EXPENSES.body.horizontal,
            paddingVertical: LINK_EXPENSES.body.vertical,
          }
        : {
            gap: sheet.gap,
            paddingBottom: sheet.gap,
            paddingHorizontal: sheet.horizontal,
            paddingTop: sheet.gap,
          },
      footer: wide
        ? {
            alignItems: "center",
            borderTopColor: colors.border,
            borderTopWidth: 1,
            flexDirection: "row",
            paddingHorizontal: footer.horizontal,
            paddingVertical: footer.vertical,
          }
        : {
            gap: sheet.gap,
            paddingBottom: sheet.bottom,
            paddingHorizontal: sheet.horizontal,
            paddingTop: sheet.gap,
          },
      footerAction: {},
      footerEnd: { flexDirection: "row", gap: footer.gap },
      grabber: {
        alignSelf: "center",
        backgroundColor: colors.border,
        borderRadius: NOTICES.grabber.radius,
        height: GRABBER.height,
        marginTop: sheet.grabberTop,
        width: GRABBER.width,
      },
      grabberArea: { paddingVertical: 0 },
      header: {
        alignItems: "center",
        columnGap: header.gap,
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: sheet.horizontal,
        paddingTop: sheet.gap,
      },
      headerForm: {
        alignItems: "center",
        borderBottomColor: colors.border,
        borderBottomWidth: 1,
        columnGap: header.gap,
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: header.horizontal,
        paddingVertical: header.vertical,
      },
      sheet: { ...sheetStyle, ...(wide ? {} : { maxHeight: sheet.maxHeight }) },
      title: { flex: 1, gap: 3 },
    });
  }

  function frameRadius() {
    if (dialog) {
      return dialog.radius;
    }

    if (link) {
      return LINK_EXPENSES.radius;
    }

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
