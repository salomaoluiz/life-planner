import {
  RoutineSwapOccurrence,
  RoutineSwapRequest,
} from "@domain/entities/routine/RoutineEntities";
import { expiryLabel } from "@domain/services/routine/routineSwapExpiry";
import { TranslationKeys } from "@presentation/i18n/types";
import { Translate } from "@screens/Routine/models/routineSummary";
import { occurrenceWhen } from "@screens/Routine/models/swapText";

// Spec 177 FR 20: one card of the "Requests for you" block, ready to draw.
export interface RequestCardUI {
  acceptA11y: string;
  acceptLabel: string;
  avatarName: string;
  chips?: [string, string];
  expires: string;
  id: string;
  meta?: string;
  note?: string;
  refuseA11y: string;
  request: RequestSource;
  title: string;
}

export type RequestSource = RoutineSwapRequest;

export interface RequestUIInput {
  languageTag: string;
  now: Date;
  request: RoutineSwapRequest;
  t: Translate;
  timeZone?: string;
  today: string;
}

// The one-line result a card turns into after Accept ("It's yours now: ...") or Refuse ("You refused. ...").
export function acceptedMessage(input: RequestUIInput): string {
  const { request, t } = input;

  return t("routines.swap.accepted", {
    name: requesterName(request, t),
    task: request.occurrence.taskName,
    when: whenOf(request.occurrence, input),
  });
}

export function refusedMessage(input: RequestUIInput): string {
  return input.t("routines.swap.refused", {
    name: requesterName(input.request, input.t),
  });
}

export function toRequestCardUI(input: RequestUIInput): RequestCardUI {
  const { languageTag, now, request, t, timeZone } = input;
  const name = requesterName(request, t);
  const expiry = expiryLabel(request.expiresAt, now, languageTag, timeZone);
  const expires = t("routines.swap.expires", {
    when: t(`routines.swap.when.${expiry.key}` as TranslationKeys, {
      date: expiry.date ?? "",
      time: expiry.time,
    }),
  });
  const base = {
    avatarName: name,
    expires,
    id: request.id,
    note: request.message ?? undefined,
    request,
  };
  const task = request.occurrence.taskName;

  if (request.kind === "SWAP" && request.swapOccurrence) {
    return {
      ...base,
      acceptA11y: t("routines.swap.acceptSwapA11y", { name }),
      acceptLabel: t("routines.swap.acceptSwap"),
      chips: [
        t("routines.swap.block.youTake", {
          occurrence: occurrenceLine(request.occurrence, input),
        }),
        t("routines.swap.block.theyTake", {
          name,
          occurrence: occurrenceLine(request.swapOccurrence, input),
        }),
      ],
      refuseA11y: t("routines.swap.refuseA11y", { task }),
      title: t("routines.swap.block.swap", { name }),
    };
  }

  return {
    ...base,
    acceptA11y: t("routines.swap.acceptA11y", { task }),
    acceptLabel: t("routines.swap.accept"),
    meta: t("routines.swap.block.metaPass", {
      audience:
        request.target === null
          ? t("routines.swap.block.open")
          : t("routines.swap.block.justYou"),
      routine: request.occurrence.routineName,
      when: whenOf(request.occurrence, input),
    }),
    refuseA11y: t("routines.swap.refuseA11y", { task }),
    title: t("routines.swap.block.pass", { name, task }),
  };
}

function occurrenceLine(
  occurrence: RoutineSwapOccurrence,
  input: RequestUIInput,
): string {
  return `${occurrence.taskName} · ${whenOf(occurrence, input)}`;
}

function requesterName(request: RoutineSwapRequest, t: Translate): string {
  return request.requester?.name ?? t("routines.formerMember");
}

function whenOf(
  occurrence: RoutineSwapOccurrence,
  input: RequestUIInput,
): string {
  return occurrenceWhen({
    dueDate: occurrence.dueDate,
    languageTag: input.languageTag,
    t: input.t,
    time: occurrence.time,
    today: input.today,
  });
}
