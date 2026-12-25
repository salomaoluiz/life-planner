// Spec 186 (artboards "Web · Tarefa", "Web · Hoje com estoque", "Celular · Hoje", "Web · Estoque"): the colors of the stock
// consumption design that no theme token matches: the purple of a stock chip, the three stock state pairs, the amber of a
// paused link and of the confirm panel, the quiet tiles and the sub line of the dark toast. Fixed design values, on the ignore
// list of the color-literal lint rule.
export interface StockPalette {
  // The "Takes out 200 g of Dog food" chip: its fill, its text and the stroke of its box icon.
  chipBackground: string;
  chipIcon: string;
  chipText: string;
  // The amber confirm panel (the delete dialog of an item that routines use).
  confirmPanelBackground: string;
  confirmPanelBorder: string;
  confirmPanelText: string;
  // The dashed border of the "Add stock item" button.
  dashedBorder: string;
  // The "=" tile of an adjust row of the stock history and the 1 px line between its rows.
  historyAdjustBackground: string;
  historyAdjustText: string;
  historyRowBorder: string;
  // The low and out of stock pairs.
  lowBackground: string;
  lowText: string;
  // The "In stock" pair (the ask card shows it; the rows do not).
  okBackground: string;
  okText: string;
  outBackground: string;
  outText: string;
  // The link row whose unit changed: its line, its fill and its hint.
  pausedBackground: string;
  pausedBorder: string;
  pausedText: string;
  // The "Used in routines" row of the stock item.
  routineRowBackground: string;
  // The fill of a skipped ask card toggle.
  skippedBackground: string;
  // The hint of the dark toast and the line of its action button.
  toastActionBorder: string;
  toastHint: string;
}

const LIGHT: StockPalette = {
  chipBackground: "#F1EAFE",
  chipIcon: "#6D28D9",
  chipText: "#4C1D95",
  confirmPanelBackground: "#FFFAEB",
  confirmPanelBorder: "#FEDF89",
  confirmPanelText: "#7A2E0E",
  dashedBorder: "#9AA3B5",
  historyAdjustBackground: "#EEF0F3",
  historyAdjustText: "#3A4150",
  historyRowBorder: "#EEF0F3",
  lowBackground: "#FEF0C7",
  lowText: "#7A2E0E",
  okBackground: "#E5F6EA",
  okText: "#14532D",
  outBackground: "#FEE4E2",
  outText: "#7A271A",
  pausedBackground: "#FFFAEB",
  pausedBorder: "#F79009",
  pausedText: "#7A2E0E",
  routineRowBackground: "#F8F9FB",
  skippedBackground: "#EEF0F3",
  toastActionBorder: "#667085",
  toastHint: "#D0D5DD",
};

const DARK: StockPalette = {
  chipBackground: "rgba(167,139,250,0.18)",
  chipIcon: "#C4B5FD",
  chipText: "#DDD6FE",
  confirmPanelBackground: "rgba(245,185,74,0.12)",
  confirmPanelBorder: "rgba(245,185,74,0.4)",
  confirmPanelText: "#F5B94A",
  dashedBorder: "#6B7587",
  historyAdjustBackground: "#252B36",
  historyAdjustText: "#C9CEDA",
  historyRowBorder: "#252B36",
  lowBackground: "rgba(245,185,74,0.16)",
  lowText: "#F5B94A",
  okBackground: "rgba(61,214,140,0.14)",
  okText: "#6EE7A8",
  outBackground: "rgba(255,128,128,0.16)",
  outText: "#FFB4AB",
  pausedBackground: "rgba(245,185,74,0.12)",
  pausedBorder: "#F5B94A",
  pausedText: "#F5B94A",
  routineRowBackground: "#1E232C",
  skippedBackground: "#252B36",
  toastActionBorder: "#667085",
  toastHint: "#D0D5DD",
};

export function stockPalette(isDark: boolean): StockPalette {
  return isDark ? DARK : LIGHT;
}
