const PREFIX = "financial.inbox.upcomingModal";

const upcomingModalTestIds = {
  close: `${PREFIX}-close`,
  empty: `${PREFIX}.empty`,
  error: `${PREFIX}.error`,
  filter: (value: string) => `${PREFIX}.filter.${value}`,
  filters: `${PREFIX}.filters`,
  fxMissing: `${PREFIX}.fxMissing`,
  loading: `${PREFIX}.loading`,
  month: (month: string) => `${PREFIX}.month.${month}`,
  row: (key: string) => `${PREFIX}.row.${key}`,
  sheet: PREFIX,
  summary: `${PREFIX}.summary`,
  summaryLine: `${PREFIX}.summaryLine`,
} as const;

export default upcomingModalTestIds;
