import enUS from "@presentation/i18n/translations/en-US";
import ptBR from "@presentation/i18n/translations/pt-BR";

import { routineItemLabel } from "./routineNoticeLabel";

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

const tEn = translatorOf({ notifications: enUS.translation.notifications });
const tPt = translatorOf({ notifications: ptBR.translation.notifications });
const snapshot = {
  actorName: "Marina",
  description: "Trash",
  ownerName: "Ana",
  taskName: "Trash",
  theirsName: "Plants",
  when: "today 20:00",
  yoursName: "Dishes",
};

it("SHOULD read each event from the snapshot, names only", () => {
  function label(extra: object, t = tEn) {
    return routineItemLabel(
      { snapshot: { ...snapshot, ...extra } },
      t as never,
    );
  }

  expect(label({ swapEvent: "REQUEST", swapKind: "PASS" })).toBe(
    "Marina asks you to take a task: Trash · today 20:00. Tap to accept or refuse.",
  );
  expect(label({ swapEvent: "REQUEST", swapKind: "SWAP" })).toBe(
    "Marina proposes a swap: Plants for Dishes.",
  );
  expect(label({ swapEvent: "ACCEPTED" })).toBe(
    'Marina took "Trash" today 20:00.',
  );
  expect(label({ swapEvent: "TAKEN" })).toBe(
    'Marina took "Trash" today 20:00.',
  );
  expect(label({ swapEvent: "REFUSED" })).toBe(
    'Marina refused "Trash" today 20:00.',
  );
  expect(label({ swapEvent: "CHANGED" })).toBe(
    'Marina changed "Trash" today 20:00 to Ana.',
  );
  expect(label({ swapEvent: "CHANGED" }, tPt)).toBe(
    'Marina mudou "Trash" today 20:00 para Ana.',
  );
});

it("SHOULD fall back to empty names AND the description WHEN the snapshot has no names", () => {
  const t = jest.fn((_key: string, params?: Record<string, unknown>) =>
    JSON.stringify(params),
  );

  routineItemLabel(
    { snapshot: { description: "Fallback task" } } as never,
    t as never,
  );

  expect(t).toHaveBeenCalledWith(
    "notifications.routineSwap.newPass",
    expect.objectContaining({
      name: "",
      owner: "",
      task: "Fallback task",
      theirs: "",
      when: "",
      yours: "",
    }),
  );
});
