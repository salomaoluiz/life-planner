import {
  ClosingDraftSummaryEntity,
  ClosingInfoEntity,
} from "@domain/entities/stock/PurchaseEntity";

// Spec 138 FR 17: what a purchase shows about its closing.
//  - DRAFT: a saved draft and nobody holds a valid lock ("Continuar fechamento")
//  - MINE: the current user holds the lock (another device); the action is still "Continuar fechamento"
//  - OTHER: another member holds a valid lock ("Assumir")
export interface ClosingNoticeState {
  count: number;
  kind: "DRAFT" | "MINE" | "OTHER";
  name?: string;
  step: number;
}

const DEFAULT_COUNT = 4;

export function closingNoticeOf(input: {
  closing?: ClosingInfoEntity;
  closingDraft?: ClosingDraftSummaryEntity;
  userId?: string;
}): ClosingNoticeState | undefined {
  const { closing, closingDraft, userId } = input;
  const step = closingDraft?.stepIndex ?? 1;
  const count = closingDraft?.stepCount ?? DEFAULT_COUNT;

  if (closing) {
    return closing.by.id === userId
      ? { count, kind: "MINE", step }
      : { count, kind: "OTHER", name: closing.by.name, step };
  }

  return closingDraft ? { count, kind: "DRAFT", step } : undefined;
}
