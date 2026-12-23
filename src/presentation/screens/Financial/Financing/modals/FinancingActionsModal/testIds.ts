const financingActionsTestIds = {
  account: "financial.financing.actions.account",
  amount: "financial.financing.actions.amount",
  balance: "financial.financing.actions.balance",
  date: "financial.financing.actions.date",
  error: "financial.financing.actions.error",
  fixedHeader: "financial.financing.actions.fixedHeader",
  installmentAmount: "financial.financing.actions.installmentAmount",
  installments: "financial.financing.actions.installments",
  mode: "financial.financing.actions.mode",
  sheet: "financial.financing.actions.sheet",
  submit: "financial.financing.actions.submit",
  termAmortization: "financial.financing.actions.termAmortization",
  termKind: (kind: "amortization" | "amount" | "installments") =>
    `financial.financing.actions.term.kind.${kind}`,
  tab: (tab: "adjust" | "amortize" | "term") =>
    `financial.financing.actions.tab.${tab}`,
} as const;

export default financingActionsTestIds;
