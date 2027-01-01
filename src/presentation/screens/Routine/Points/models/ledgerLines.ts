import { RoutinePointsLedgerItem } from "@domain/entities/routine/RoutinePointsEntities";
import { TranslationKeys } from "@presentation/i18n/types";
import { shortDay } from "@screens/Routine/models/dates";

export interface LedgerLineUI {
  date: string;
  key: string;
  // "+35", "−120" or "0": the sign is in the text, the colour only backs it up.
  pointsText: string;
  // A refused or cancelled request: struck through, worth 0.
  struck: boolean;
  subtitle?: string;
  title: string;
  tone: "expense" | "income" | "secondary" | "warning";
}

type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

const STATUS_KEYS = {
  CANCELLED: "routines.points.ledger.cancelled",
  CONFIRMED: "routines.points.ledger.confirmed",
  REFUSED: "routines.points.ledger.refused",
  REQUESTED: "routines.points.ledger.requested",
} as const satisfies Record<string, TranslationKeys>;

const REDEMPTION_TONES = {
  CANCELLED: "secondary",
  CONFIRMED: "expense",
  REFUSED: "secondary",
  REQUESTED: "warning",
} as const satisfies Record<string, LedgerLineUI["tone"]>;

// Spec 189 FR 21: the lines of the viewer's statement as the API sends them (newest first). Earned lines read
// "<task> · <routine> · <weight>" with "in place of <name>" when someone else's turn; a request is amber until it is
// confirmed (red "−N"), a refused or cancelled one is struck through as 0.
export function toLedgerLines(
  items: RoutinePointsLedgerItem[],
  t: Translate,
  languageTag: string,
  format: Intl.NumberFormat = new Intl.NumberFormat(languageTag),
): LedgerLineUI[] {
  return items.map((item, index) => {
    const date = shortDay(item.date, languageTag);

    if (item.kind === "EARNED") {
      const weight =
        item.weight === undefined
          ? ""
          : t(`routines.tasks.form.weight.${item.weight}` as TranslationKeys);

      return {
        date,
        key: `${item.taskId}-${item.date}-${index}`,
        pointsText: `+${format.format(item.points)}`,
        struck: false,
        subtitle: item.coveredUserName
          ? t("routines.points.ledger.covered", { name: item.coveredUserName })
          : undefined,
        title: t("routines.points.ledger.earned", {
          routine: item.routineName,
          task: item.taskName,
          weight,
        }),
        tone: "income" as const,
      };
    }

    const struck = item.status === "REFUSED" || item.status === "CANCELLED";
    const by = item.resolvedByName ? ` · ${item.resolvedByName}` : "";

    return {
      date,
      key: `redemption-${item.date}-${index}`,
      pointsText: struck ? "0" : `−${format.format(item.points)}`,
      struck,
      subtitle: `${t(STATUS_KEYS[item.status])}${by}`,
      title: t("routines.points.ledger.spent", { reward: item.rewardName }),
      tone: REDEMPTION_TONES[item.status],
    };
  });
}
