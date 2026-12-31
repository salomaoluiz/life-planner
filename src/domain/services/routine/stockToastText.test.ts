import enUS from "@presentation/i18n/translations/en-US";
import ptBR from "@presentation/i18n/translations/pt-BR";

import { stockRestoredText, stockToastText } from "./stockToastText";

const entry = {
  consumed: 0.2,
  description: "Dog food",
  fromExpiredLot: false,
  itemId: "i-1",
  outOfStock: false,
  remaining: 1,
  requested: 0.2,
  unit: "kilogram" as const,
};

// A translator over the real catalog: `{{param}}` is replaced, so both locales are asserted as the user reads them.
function translator(catalog: Record<string, unknown>) {
  return (key: string, params: Record<string, unknown> = {}) => {
    const text = key
      .split(".")
      .reduce<unknown>(
        (node, part) => (node as Record<string, unknown>)[part],
        catalog,
      ) as string;

    return text.replace(/{{(\w+)}}/g, (_all, name: string) =>
      String(params[name]),
    );
  };
}

const en = translator(enUS.translation);
const pt = translator(ptBR.translation);

describe("stockToastText", () => {
  it("SHOULD say what one item took out AND what is left", () => {
    expect(stockToastText([entry], en, "en-US")).toEqual({
      hint: "Dog food: 1 kg left.",
      title: "Took out 200 g of Dog food",
    });
  });

  it("SHOULD say it in pt-BR with the decimal comma", () => {
    expect(stockToastText([{ ...entry, remaining: 1.5 }], pt, "pt-BR")).toEqual(
      {
        hint: "Dog food: restam 1,5 kg.",
        title: "Baixou 200 g de Dog food",
      },
    );
  });

  it("SHOULD join several items with `and`", () => {
    const soap = {
      ...entry,
      consumed: 1,
      description: "Soap",
      itemId: "i-2",
      remaining: 4,
      unit: "unit" as const,
    };

    expect(stockToastText([entry, soap], en, "en-US")).toEqual({
      hint: "Dog food: 1 kg left. Soap: 4 un left.",
      title: "Took out 200 g of Dog food and 1 un of Soap",
    });
  });

  it("SHOULD warn that an item ran out", () => {
    const ran = {
      ...entry,
      consumed: 0,
      description: "Disinfectant",
      outOfStock: true,
      remaining: 0,
    };

    expect(stockToastText([ran], en, "en-US")).toEqual({
      hint: "Disinfectant ran out: nothing to take out, it is already on the shopping list.",
      title: "Done, nothing taken out of the stock",
    });
  });

  it("SHOULD warn about an expired lot", () => {
    expect(
      stockToastText([{ ...entry, fromExpiredLot: true }], en, "en-US").hint,
    ).toContain("Took some from an expired lot.");
  });

  it.each(["USER", "PAUSED", "MISSING"] as const)(
    "SHOULD say nothing was taken out when every item is skipped (%s)",
    (skipped) => {
      expect(
        stockToastText([{ ...entry, consumed: 0, skipped }], en, "en-US"),
      ).toEqual({
        hint: "",
        title: "Done, nothing taken out of the stock",
      });
    },
  );
});

it("SHOULD say what a revert put back", () => {
  expect(
    stockRestoredText(
      [{ description: "Dog food", quantity: 0.2, unit: "kilogram" }],
      en,
      "en-US",
    ),
  ).toBe("Put back 200 g of Dog food");
});
