import AccountDTO from "@application/dto/financial/AccountDTO";
import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";
import InboxUpcomingDTO from "@application/dto/financial/InboxUpcomingDTO";
import OwnerDTO from "@application/dto/user/OwnerDTO";
import { Tone } from "@components/utils/tones";
import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import { FinanceInboxSource } from "@domain/entities/financial/FinancialInboxItemEntity";
import {
  UpcomingInboxOriginEntity,
  UpcomingInboxSource,
} from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { TranslationKeys } from "@presentation/i18n/types";
import { dayMonth } from "@screens/Financial/utils/upcomingFormat";

import originLine, { OriginLine } from "./originLine";

// Spec 172 FR 8/10: one card per financing, goal or reinvestment owner: its open items (Record / Discard) and the
// "+N upcoming" line. An origin with no open item but upcoming items gets a card too (`upcomingOnly`).
export interface InboxCardUIModel {
  key: string;
  line: null | OriginLine;
  // The next upcoming item, shown without buttons when nothing is open (recorded, discarded or none).
  next: null | {
    amount: number;
    dateText: string;
    description: string;
  };
  origin?: UpcomingInboxOriginEntity;
  originId: string;
  rows: InboxItemUIModel[];
  source: UpcomingInboxSource;
  // The name of the origin (a reinvestment has none: `titleKey`).
  title?: string;
  titleKey?: TranslationKeys;
  upcomingOnly: boolean;
}

export interface InboxGroupUIModel {
  key: string;
  rows: InboxItemUIModel[];
  title?: string;
  titleKey?: TranslationKeys;
}

export interface InboxModelContext {
  accounts: AccountDTO[];
  cards: CreditCardDTO[];
  languageTag: string;
  owners: OwnerDTO[];
  // Spec 172: the computed items, to name the next item of an origin (the origin alone has only its date and amount).
  upcoming?: InboxUpcomingDTO;
}

// Spec 165 FR 34: open items grouped "Reinvestment" first, then by date (the API sends date ascending).
class InboxUIModel {
  get cards(): InboxCardUIModel[] {
    return this.builtCards;
  }

  get count() {
    return this.dto.count;
  }

  get currency(): CurrencyCode {
    return DEFAULT_CURRENCY;
  }

  get groups(): InboxGroupUIModel[] {
    return this.builtGroups;
  }

  get inTotal() {
    return this.builtIn;
  }

  get isEmpty() {
    return this.builtRows.length === 0 && this.builtCards.length === 0;
  }

  get outTotal() {
    return this.builtOut;
  }

  // Any item of an archived family is read-only (spec 042): the notice is shown and its row has no actions.
  get readOnly() {
    return this.builtRows.some((row) => row.readOnly);
  }

  get rows(): InboxItemUIModel[] {
    return this.builtRows;
  }

  private readonly builtCards: InboxCardUIModel[];

  private readonly builtGroups: InboxGroupUIModel[];

  private readonly builtIn: number;

  private readonly builtOut: number;

  private readonly builtRows: InboxItemUIModel[];

  private readonly dto: InboxListDTO;

  constructor(dto: InboxListDTO, context: InboxModelContext) {
    const rows = dto.items.map((item) => new InboxItemUIModel(item, context));
    const groups: InboxGroupUIModel[] = [];
    const cards = buildCards(rows, dto, context);
    const byDate = new Map<string, InboxItemUIModel[]>();

    rows
      .filter((row) => !isOriginSource(row.source))
      .forEach((row) => {
        const key = localDateKey(dateOf(row.value.date));
        const current = byDate.get(key);

        if (current) {
          current.push(row);
        } else {
          byDate.set(key, [row]);
        }
      });
    [...byDate.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .forEach(([key, groupRows]) => {
        groups.push({
          key: `date-${key}`,
          rows: groupRows,
          title: formatGroupTitle(groupRows[0].value.date, context.languageTag),
        });
      });

    this.builtCards = cards;
    this.builtGroups = groups;
    // A GOAL item (a transfer or an investment contribution) never counts as income (spec 168 FR 21), but it is money
    // that leaves the origin account, so the inbox summary card adds it to the outflow (fix 16 FR 8).
    this.builtIn = rows
      .filter((row) => row.source !== "GOAL" && row.amountType === "INCOME")
      .reduce((sum, row) => sum + row.amount, 0);
    this.builtOut = rows
      .filter((row) => row.amountType === "EXPENSE")
      .reduce((sum, row) => sum + row.amount, 0);
    this.builtRows = rows;
    this.dto = dto;
  }
}

export class InboxItemUIModel {
  get amount() {
    return this.item.amount;
  }

  get amountType() {
    return this.item.kind === "INCOME"
      ? ("INCOME" as const)
      : ("EXPENSE" as const);
  }

  get chipKey(): TranslationKeys | undefined {
    if (this.item.source === "REINVESTMENT") {
      return "financial.inbox.source.reinvestment";
    }
    if (this.item.source === "FINANCING") {
      return "financial.inbox.source.financing";
    }
    if (this.item.source === "GOAL") {
      return "financial.inbox.source.goal";
    }

    return this.item.tokenName ? undefined : "financial.inbox.source.api";
  }

  get chipText() {
    if (this.item.source === "REINVESTMENT") {
      return undefined;
    }

    return this.item.tokenName ?? undefined;
  }

  get currency() {
    return this.item.currency;
  }

  get dateText() {
    return formatDay(this.item.date, this.context.languageTag);
  }

  get description() {
    return this.item.description;
  }

  // The suggested card/account when its name is known, else the raw text sent by the automation.
  get detailText() {
    if (this.item.creditCardId) {
      const card = this.context.cards.find(
        (candidate) => candidate.id === this.item.creditCardId,
      );

      if (card) {
        return card.title;
      }
    }
    if (this.item.accountId) {
      const account = this.context.accounts.find(
        (candidate) => candidate.id === this.item.accountId,
      );

      if (account) {
        return account.name;
      }
    }

    return this.item.sourceText ?? undefined;
  }

  // Spec 168: "Pular este mês" replaces "Descartar" on a GOAL item.
  get discardKey(): TranslationKeys {
    return this.item.source === "GOAL"
      ? "financial.goals.skip"
      : "financial.inbox.discard";
  }

  // The origin account and the destination (the source account or the asset) of a GOAL item.
  get goalRoute() {
    const origin = this.context.accounts.find(
      (account) => account.id === this.item.accountId,
    )?.name;
    const destinationId = this.item.toAccountId ?? this.item.assetId;
    const destination =
      this.context.accounts.find((account) => account.id === destinationId)
        ?.name ??
      this.item.goal?.sources.find((source) => source.id === destinationId)
        ?.name;

    return origin && destination
      ? `${origin} → ${destination}`
      : (destination ?? origin ?? "");
  }

  // Spec 168: a GOAL item wears the icon and the color of its goal.
  get icon() {
    if (this.item.source === "GOAL") {
      return this.item.goal?.icon ?? "piggy-bank-outline";
    }

    return this.item.kind === "INCOME" ? "arrow-up" : "arrow-down";
  }

  get iconColor() {
    return this.item.goal?.color ?? undefined;
  }

  get id() {
    return this.item.id;
  }

  get missingFxCount() {
    return this.item.missingFxCount;
  }

  get readOnly() {
    return this.archivedOwnerIds.has(this.item.ownerId);
  }

  get source(): FinanceInboxSource {
    return this.item.source;
  }

  get sourceTone(): Tone {
    return this.item.source === "REINVESTMENT" || this.item.source === "GOAL"
      ? "accent"
      : "neutral";
  }

  // Spec 168 section 8: "{date} · {origin} → {destination}" of a GOAL item (the chip says "Objetivo").
  get subtitle() {
    if (this.item.source === "GOAL") {
      return [this.dateText, this.goalRoute].filter(Boolean).join(" · ");
    }
    const detail = this.detailText;
    const parts = detail ? [this.dateText, detail] : [this.dateText];

    return parts.join(" · ");
  }

  get tone() {
    if (this.item.source === "GOAL") {
      return "accent" as const;
    }

    return this.item.kind === "INCOME"
      ? ("income" as const)
      : ("expense" as const);
  }

  get value() {
    return this.item;
  }

  private readonly archivedOwnerIds: Set<string>;

  private readonly context: InboxModelContext;

  private readonly item: InboxItemDTO;

  constructor(item: InboxItemDTO, context: InboxModelContext) {
    this.archivedOwnerIds = new Set(
      context.owners.filter((owner) => owner.archived).map((owner) => owner.id),
    );
    this.context = context;
    this.item = item;
  }
}

function buildCards(
  rows: InboxItemUIModel[],
  dto: InboxListDTO,
  context: InboxModelContext,
): InboxCardUIModel[] {
  const originByKey = new Map(
    dto.upcomingOrigins.map((origin) => [
      `${origin.source}:${origin.originId}`,
      origin,
    ]),
  );
  const cards = new Map<string, InboxCardUIModel>();

  rows
    .filter((row) => isOriginSource(row.source))
    .forEach((row) => {
      const source = row.source as UpcomingInboxSource;
      const originId = originIdOfRow(row);
      const key = `${source}:${originId}`;
      const card = cards.get(key);

      if (card) {
        card.rows.push(row);

        return;
      }
      const origin = originByKey.get(key);

      cards.set(key, {
        key,
        line: origin
          ? originLine(origin, context.languageTag, { showNext: false })
          : null,
        next: null,
        origin,
        originId,
        rows: [row],
        source,
        ...titleOf(source, origin, row),
        upcomingOnly: false,
      });
    });
  dto.upcomingOrigins.forEach((origin) => {
    const key = `${origin.source}:${origin.originId}`;

    if (cards.has(key) || origin.count === 0 || !origin.next) {
      return;
    }
    const line = originLine(origin, context.languageTag);

    cards.set(key, {
      key,
      line,
      next: {
        amount: origin.next.amount,
        dateText: dayMonth(origin.next.date, context.languageTag),
        description:
          context.upcoming?.items.find((item) => item.key === origin.next?.key)
            ?.description ??
          origin.name ??
          "",
      },
      origin,
      originId: origin.originId,
      rows: [],
      source: origin.source,
      ...titleOf(origin.source, origin),
      upcomingOnly: true,
    });
  });

  // Origins with an open item first (earliest open item date), then the upcoming-only ones by their next date.
  return [...cards.values()].sort((left, right) => {
    if (left.upcomingOnly !== right.upcomingOnly) {
      return left.upcomingOnly ? 1 : -1;
    }
    const leftDate = left.rows[0]?.value.date ?? left.origin?.next?.date ?? "";
    const rightDate =
      right.rows[0]?.value.date ?? right.origin?.next?.date ?? "";

    return (
      leftDate.localeCompare(rightDate) || left.key.localeCompare(right.key)
    );
  });
}

function dateOf(iso: string) {
  return new Date(iso);
}

function formatDay(iso: string, languageTag: string) {
  return new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    month: "short",
  }).format(dateOf(iso));
}

function formatGroupTitle(iso: string, languageTag: string) {
  const date = dateOf(iso);
  const weekday = new Intl.DateTimeFormat(languageTag, {
    weekday: "short",
  }).format(date);
  const month = new Intl.DateTimeFormat(languageTag, {
    month: "short",
  }).format(date);

  return `${weekday}, ${date.getDate()} ${month}`;
}

function isOriginSource(source: FinanceInboxSource) {
  return (
    source === "FINANCING" || source === "GOAL" || source === "REINVESTMENT"
  );
}

function localDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// The financing, goal or owner (reinvestment) an open item belongs to.
function originIdOfRow(row: InboxItemUIModel): string {
  const item = row.value;

  if (item.source === "FINANCING") {
    return item.financingId ?? item.id;
  }

  return item.source === "GOAL" ? (item.goalId ?? item.id) : item.ownerId;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function titleOf(
  source: UpcomingInboxSource,
  origin?: UpcomingInboxOriginEntity,
  row?: InboxItemUIModel,
): { title?: string; titleKey?: TranslationKeys } {
  if (source === "REINVESTMENT") {
    return { titleKey: "financial.inbox.source.reinvestment" };
  }

  return { title: origin?.name ?? row?.description };
}

export default InboxUIModel;
