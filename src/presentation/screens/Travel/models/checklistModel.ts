import { Tone } from "@components/utils/tones";
import {
  CHECKLIST_GROUPS,
  ChecklistGroup,
  ChecklistItem,
  ChecklistLookups,
  ChecklistState,
  ChecklistTemplateItem,
} from "@domain/entities/travel/TripChecklistEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";

import { daysBetween, formatDay } from "./tripDates";

export interface ApplyPreview {
  created: number;
  more: number;
  rows: { date?: string; title: string }[];
  skipped: number;
}

export interface ChecklistGroupView {
  done: number;
  group: ChecklistGroup;
  items: ChecklistItem[];
  total: number;
}

export type ChecklistTab = "all" | "done" | "pending";

export interface ChecklistText {
  key: TranslationKeys;
  params?: Record<string, number | string>;
}

// The keys the apply modal gives to what is picked.
const PRESET_PREFIX = "preset:";
const TEMPLATE_PREFIX = "template:";
const DAY_MS = 86_400_000;
const DUE_SOON_DAYS = 7;
const PREVIEW_ROWS = 9;

export interface DueBadge {
  // A plain date (ON_TIME) or a translated text (the other states).
  label?: string;
  text?: ChecklistText;
  tone: Tone;
}

// Spec 155 FR 15: the same key the server compares (trim, single spaces, lower case, no accents).
function checklistTitleKey(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

// Spec 155 FR 5: `startDate - daysBefore`, never stored.
function deadlineOf(startDate: string, daysBefore: number): string {
  const [year, month, date] = startDate.split("-").map(Number);
  const time = Date.UTC(year, month - 1, date) - daysBefore * DAY_MS;

  return new Date(time).toISOString().slice(0, 10);
}

// FR 18: "departure in N days (date)" or "departed N days ago".
function departureText(
  trip: Pick<Trip, "startDate">,
  today: string,
  languageTag: string,
): ChecklistText {
  const startDate = trip.startDate ?? today;
  const days = daysBetween(today, startDate);
  const date = formatDay(startDate, languageTag, today);

  return days >= 0
    ? {
        key: pluralKey("travel.checklist.departureIn", days),
        params: { date, days },
      }
    : {
        key: pluralKey("travel.checklist.departedAgo", -days),
        params: { days: -days },
      };
}

// FR 9: "Done by <name> · <date>" ("by you" for the requesting user, only the date when there is no one).
function doneText(
  item: Pick<ChecklistItem, "doneAt" | "doneBy">,
  lookups: ChecklistLookups | undefined,
  userId: string | undefined,
  today: string,
  languageTag: string,
): ChecklistText {
  const date = item.doneAt
    ? formatDay(item.doneAt.slice(0, 10), languageTag, today)
    : "";

  if (item.doneBy && item.doneBy === userId) {
    return { key: "travel.checklist.doneByYou", params: { date } };
  }

  const name = lookups?.users.find((user) => user.id === item.doneBy)?.name;

  return name
    ? { key: "travel.checklist.doneBy", params: { date, name } }
    : { key: "travel.checklist.doneOn", params: { date } };
}

// FR 17, 19: the badge of a pending item ("Late · 12 Nov", "Due in 4 days · 12 Dec", "11 Jan", "No deadline"). A done
// item has no badge: it shows `doneText`.
function dueBadge(
  item: Pick<ChecklistItem, "dueDate" | "state">,
  today: string,
  languageTag: string,
): DueBadge {
  const date = item.dueDate ? formatDay(item.dueDate, languageTag, today) : "";

  switch (item.state) {
    case ChecklistState.DUE_SOON: {
      const days = item.dueDate ? daysBetween(today, item.dueDate) : 0;

      return {
        text:
          days === 0
            ? { key: "travel.checklist.state.DUE_TODAY" }
            : {
                key: pluralKey("travel.checklist.state.DUE_SOON", days),
                params: { date, days },
              },
        tone: "warning",
      };
    }
    case ChecklistState.LATE:
      return {
        text: { key: "travel.checklist.state.LATE", params: { date } },
        tone: "expense",
      };
    case ChecklistState.ON_TIME:
      return { label: date, tone: "neutral" };
    default:
      return {
        text: { key: "travel.checklist.state.NO_DEADLINE" },
        tone: "neutral",
      };
  }
}

// FR 7 (the server order is kept): the rows of a tab, grouped in the fixed group order; a group with no row is hidden.
function groupItems(
  items: ChecklistItem[],
  tab: ChecklistTab,
): ChecklistGroupView[] {
  return CHECKLIST_GROUPS.flatMap((group) => {
    const own = items.filter((item) => item.group === group);
    const rows = own.filter((item) => matchesTab(item, tab));

    if (rows.length === 0) {
      return [];
    }

    return [
      {
        done: own.filter((item) => item.state === ChecklistState.DONE).length,
        group,
        items: rows,
        total: own.length,
      },
    ];
  });
}

function matchesTab(item: ChecklistItem, tab: ChecklistTab): boolean {
  if (tab === "all") {
    return true;
  }

  return tab === "done"
    ? item.state === ChecklistState.DONE
    : item.state !== ChecklistState.DONE;
}

// The state of a pending item with a deadline against `today` (the client mirror of the server rule, FR 6).
function pendingState(
  dueDate: string | undefined,
  today: string,
): ChecklistState {
  if (!dueDate) {
    return ChecklistState.NO_DEADLINE;
  }

  const days = daysBetween(today, dueDate);

  if (days < 0) {
    return ChecklistState.LATE;
  }

  return days <= DUE_SOON_DAYS
    ? ChecklistState.DUE_SOON
    : ChecklistState.ON_TIME;
}

// Spec 155 section 8: what "Apply" will create, with the same duplicate rule as the server (the server answer is the
// truth: the toast shows what it did).
function previewApply(
  sources: ChecklistTemplateItem[][],
  trip: Pick<Trip, "startDate">,
  travelers: { id: string }[],
  existing: ChecklistItem[],
  today: string,
  languageTag: string,
): ApplyPreview {
  const seen = new Set(
    existing.map(
      (item) =>
        `${checklistTitleKey(item.title)}|${item.group}|${item.travelerId ?? ""}`,
    ),
  );
  const rows: ApplyPreview["rows"] = [];
  let skipped = 0;
  let created = 0;

  for (const entry of sources.flat()) {
    const owners = entry.perTraveler ? travelers.map((item) => item.id) : [""];

    for (const owner of owners) {
      const key = `${checklistTitleKey(entry.title)}|${entry.group}|${owner}`;

      if (seen.has(key)) {
        skipped += 1;
        continue;
      }

      seen.add(key);
      created += 1;
      if (rows.length < PREVIEW_ROWS) {
        rows.push({
          date:
            entry.daysBefore === undefined
              ? undefined
              : formatDay(
                  deadlineOf(trip.startDate ?? today, entry.daysBefore),
                  languageTag,
                  today,
                ),
          title: entry.title,
        });
      }
    }
  }

  return { created, more: Math.max(0, created - rows.length), rows, skipped };
}

// "<group> · <responsible> · <N days before | No deadline>" of the row.
function subtitleParts(
  item: ChecklistItem,
  lookups: ChecklistLookups | undefined,
): { group: ChecklistGroup; responsible?: string } {
  return {
    group: item.group,
    responsible: lookups?.travelers.find(
      (traveler) => traveler.id === item.travelerId,
    )?.name,
  };
}

function tabCount(items: ChecklistItem[], tab: ChecklistTab): number {
  return items.filter((item) => matchesTab(item, tab)).length;
}

// FR 8: the optimistic tick (`true`) or untick (`false`) of the rows the user just changed.
function withOverlay(
  items: ChecklistItem[],
  overlay: Record<string, boolean>,
  userId: string | undefined,
  today: string,
): ChecklistItem[] {
  return items.map((item) => {
    const ticked = overlay[item.id];

    if (ticked === undefined) {
      return item;
    }

    return ticked
      ? {
          ...item,
          doneAt: new Date().toISOString(),
          doneBy: userId,
          state: ChecklistState.DONE,
        }
      : {
          ...item,
          doneAt: undefined,
          doneBy: undefined,
          state: pendingState(item.dueDate, today),
        };
  });
}

export {
  checklistTitleKey,
  deadlineOf,
  departureText,
  doneText,
  DUE_SOON_DAYS,
  dueBadge,
  groupItems,
  pendingState,
  PRESET_PREFIX,
  previewApply,
  subtitleParts,
  tabCount,
  TEMPLATE_PREFIX,
  withOverlay,
};
