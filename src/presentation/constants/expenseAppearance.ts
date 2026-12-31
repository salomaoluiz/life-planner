// Spec 187 (artboards "Web · Rotina Gastos", "Celular · Gastos", "Web · Finanças"): the colors of the linked expenses design
// that no theme token matches: the violet stock tile, the orange routine chip, the grey of a planned amount, the month bar, the
// amber note of the link modal, the overlay of its dialog and the aside fill. Fixed design values, on the ignore list of the
// color-literal lint rule.
export interface ExpensePalette {
  // The aside column of the link modal.
  asideBackground: string;
  // The routine chip of a finance row ("Routine: Pet care").
  chipBackground: string;
  chipIcon: string;
  chipText: string;
  // The bar of a month that is not the current one.
  monthBar: string;
  // The amber note of the link modal ("Installments, recurrences and splits are linked whole").
  noteBackground: string;
  noteBorder: string;
  noteText: string;
  // The scrim of the link dialog and sheet.
  overlay: string;
  // The grey amount of a planned row and of the "Planned until the end of the month" value.
  plannedAmount: string;
  plannedValue: string;
  // The stock tile (outside the finance total).
  stockBackground: string;
  stockBorder: string;
  stockSub: string;
  stockText: string;
  // The "SUGGESTIONS" label.
  suggestionsLabel: string;
  // The selected tab text of the underline tabs.
  tabSelectedText: string;
}

const LIGHT: ExpensePalette = {
  asideBackground: "#F8F9FB",
  chipBackground: "#FCE7D6",
  chipIcon: "#B45309",
  chipText: "#7C2D12",
  monthBar: "#C7CBF3",
  noteBackground: "#FFF7ED",
  noteBorder: "#FED7AA",
  noteText: "#7C2D12",
  overlay: "rgba(17,24,39,0.45)",
  plannedAmount: "#8A93A6",
  plannedValue: "#5B6475",
  stockBackground: "#F6F1FF",
  stockBorder: "#E2D6FB",
  stockSub: "#5B21B6",
  stockText: "#4C1D95",
  suggestionsLabel: "#B45309",
  tabSelectedText: "#2E379A",
};

const DARK: ExpensePalette = {
  asideBackground: "#1E232C",
  chipBackground: "rgba(245,158,90,0.18)",
  chipIcon: "#F5B94A",
  chipText: "#FDBA74",
  monthBar: "rgba(124,140,255,0.35)",
  noteBackground: "rgba(245,185,74,0.12)",
  noteBorder: "rgba(245,185,74,0.4)",
  noteText: "#F5B94A",
  overlay: "rgba(5,7,10,0.72)",
  plannedAmount: "#7A8497",
  plannedValue: "#9AA3B2",
  stockBackground: "rgba(167,139,250,0.14)",
  stockBorder: "rgba(167,139,250,0.35)",
  stockSub: "#C4B5FD",
  stockText: "#DDD6FE",
  suggestionsLabel: "#F5B94A",
  tabSelectedText: "#AEB8FF",
};

export function expensePalette(isDark: boolean): ExpensePalette {
  return isDark ? DARK : LIGHT;
}
