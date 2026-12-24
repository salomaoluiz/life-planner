import { RoutineSwapRequest } from "@domain/entities/routine/RoutineEntities";
import enUS from "@presentation/i18n/translations/en-US";
import ptBR from "@presentation/i18n/translations/pt-BR";

import {
  acceptedMessage,
  refusedMessage,
  toRequestCardUI,
} from "./requestUIModel";

function translatorOf(table: Record<string, unknown>) {
  return (key: string, params?: Record<string, unknown>) => {
    const value = key
      .split(".")
      .reduce<unknown>(
        (node, part) => (node as Record<string, unknown>)?.[part],
        table,
      );

    return String(value ?? key).replace(/{{(\w+)}}/g, (_, name: string) =>
      String(params?.[name]),
    );
  };
}

const tEn = translatorOf({ routines: enUS.translation.routines });
const tPt = translatorOf({ routines: ptBR.translation.routines });
const occurrence = {
  dueDate: "2026-12-23",
  routineId: "r-1",
  routineName: "House",
  taskId: "t-1",
  taskName: "Trash",
  time: { kind: "EXACT" as const, time: "20:00" },
  weight: 2,
};
const request: RoutineSwapRequest = {
  createdAt: "2026-12-23T10:00:00Z",
  expiresAt: "2026-12-23T23:00:00Z",
  familyId: "f-1",
  id: "q-1",
  kind: "PASS",
  message: "Late today.",
  nobodyLeft: false,
  occurrence,
  requester: { id: "u-2", name: "Marina" },
  resolvedAt: null,
  resolvedBy: null,
  status: "OPEN",
  swapOccurrence: null,
  target: { id: "u-1", name: "Ana" },
};
const input = {
  languageTag: "en-US",
  now: new Date("2026-12-23T13:00:00Z"),
  request,
  t: tEn as never,
  timeZone: "UTC",
  today: "2026-12-23",
};

describe("toRequestCardUI", () => {
  it("SHOULD build a pass card with the meta, the note AND the expiry", () => {
    const card = toRequestCardUI(input);

    expect(card).toMatchObject({
      acceptA11y: 'Accept "Trash"',
      acceptLabel: "Accept",
      avatarName: "Marina",
      expires: "Expires today 23:00",
      meta: "Pass · today 20:00 · House · just for you",
      note: "Late today.",
      refuseA11y: 'Refuse "Trash"',
      title: 'Marina asks you to take "Trash"',
    });
    expect(card.chips).toBeUndefined();
  });

  it("SHOULD say the family WHEN the request is open", () => {
    expect(
      toRequestCardUI({ ...input, request: { ...request, target: null } }).meta,
    ).toContain("open to the family");
  });

  it("SHOULD build a swap card with the two sides as chips", () => {
    const card = toRequestCardUI({
      ...input,
      request: {
        ...request,
        kind: "SWAP",
        swapOccurrence: {
          ...occurrence,
          dueDate: "2026-12-25",
          taskName: "Plants",
          time: { kind: "PERIOD", period: "MORNING" },
        },
      },
    });

    expect(card.title).toBe("Marina proposes a swap");
    expect(card.acceptLabel).toBe("Accept swap");
    expect(card.chips).toEqual([
      "You take: Trash · today 20:00",
      "Marina takes: Plants · Fri 25 morning",
    ]);
  });

  it("SHOULD read a former member AND pt-BR", () => {
    expect(
      toRequestCardUI({ ...input, request: { ...request, requester: null } })
        .avatarName,
    ).toBe("Former member");
    expect(toRequestCardUI({ ...input, t: tPt as never }).acceptLabel).toBe(
      "Aceitar",
    );
  });
});

describe("result messages", () => {
  it("SHOULD tell who was informed AND what went back", () => {
    expect(acceptedMessage(input)).toBe(
      'It\'s yours now: "Trash" today 20:00. Marina was told.',
    );
    expect(refusedMessage(input)).toBe("You refused. It went back to Marina.");
  });
});
