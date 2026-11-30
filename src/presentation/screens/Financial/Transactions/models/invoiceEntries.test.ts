import { makeInvoiceWithSplit } from "../mocks/invoice.mocks";
import { buildInvoiceEntries } from "./invoiceEntries";

it("SHOULD group the 5 parts into one split entry between the plain purchases, parts by position", () => {
  const entries = makeInvoiceWithSplit().entries;

  expect(entries.map((entry) => entry.kind)).toEqual([
    "purchase",
    "split",
    "purchase",
  ]);

  const split = entries[1].kind === "split" ? entries[1].split : undefined;

  expect(split).toMatchObject({
    description: "Market",
    id: "split-1",
    isFiltered: false,
    matchedCount: 5,
    othersCount: 0,
    partCount: 5,
    totalCents: 28000,
  });
  expect(split?.parts.map((part) => part.splitPosition)).toEqual([
    0, 1, 2, 3, 4,
  ]);
  expect(split?.parts[4].amountCents).toBe(-440);
  expect(split?.parts[0].inherited).toBe(true);
});

it("SHOULD fall back to plain purchases WHEN the summary is missing", () => {
  const entries = makeInvoiceWithSplit(5, false).entries;

  expect(entries).toHaveLength(7);
  expect(entries.every((entry) => entry.kind === "purchase")).toBe(true);
});

it("SHOULD expose the matching share of a filtered split and the others", () => {
  const entries = makeInvoiceWithSplit(1).entries;
  const split = entries[1].kind === "split" ? entries[1].split : undefined;

  expect(split).toMatchObject({
    isFiltered: true,
    matchedCents: 12000,
    matchedCount: 1,
    othersCents: 16000,
    othersCount: 4,
    totalCents: 28000,
  });
});

it("SHOULD mark the split as deleting only WHEN every part is being deleted", () => {
  const invoice = makeInvoiceWithSplit();
  const parts = invoice.purchases.filter((purchase) => purchase.splitId);
  const states = new Map(
    parts.map((part) => [part.id, "deleting" as const] as const),
  );
  const all = invoice.withOverlay({
    added: [],
    replaced: new Map(),
    states,
  }).entries;
  const some = invoice.withOverlay({
    added: [],
    replaced: new Map(),
    states: new Map([[parts[0].id, "deleting" as const]]),
  }).entries;

  expect(all[1].kind === "split" && all[1].split.isDeleting).toBe(true);
  expect(some[1].kind === "split" && some[1].split.isDeleting).toBe(false);
});

it("SHOULD never group an optimistically added purchase", () => {
  const invoice = makeInvoiceWithSplit();
  const added = {
    ...invoice.purchases[0],
    id: "new",
    pendingState: "saving" as const,
  };

  expect(
    buildInvoiceEntries([...invoice.purchases, added], undefined).every(
      (entry) => entry.kind === "purchase",
    ),
  ).toBe(true);
  expect(
    invoice
      .withOverlay({ added: [added], replaced: new Map(), states: new Map() })
      .entries.filter((entry) => entry.kind === "split"),
  ).toHaveLength(1);
});
