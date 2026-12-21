import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { InboxRowUIModel } from "@screens/Home/models/InboxUIModel";

import { buildEntries } from "./transactionList";

const now = new Date(2026, 11, 17, 12, 0);

function row(id: string, date: Date, kind: "EXPENSE" | "INCOME" = "EXPENSE") {
  return new InboxRowUIModel(
    {
      accountId: "account-1",
      amount: 2340,
      date: date.toISOString(),
      description: `Item ${id}`,
      id,
      kind,
    } as InboxItemDTO,
    [],
    "en-US",
  );
}

describe('buildEntries with open "To record" items (spec 166 FR 15)', () => {
  it("SHOULD put an item on its day AND leave the net of the day untouched", () => {
    const entries = buildEntries([], now, [], {
      inbox: [row("a", new Date(2026, 11, 20))],
    });

    expect(entries.map((entry) => entry.kind)).toEqual(["header", "inbox"]);
    expect(entries[0]).toMatchObject({ dateKey: "2026-12-20", netCents: 0 });
    expect(entries[1]).toMatchObject({ key: "inbox-a", kind: "inbox" });
  });

  it("SHOULD place an item dated before today on today (it is still to be recorded)", () => {
    const entries = buildEntries([], now, [], {
      inbox: [row("late", new Date(2026, 11, 10))],
    });

    expect(entries[0]).toMatchObject({ dateKey: "2026-12-17", kind: "header" });
    expect(entries[0]).toMatchObject({ label: { kind: "today" } });
  });

  it("SHOULD group items of the same day under one header, newest day first", () => {
    const entries = buildEntries([], now, [], {
      inbox: [
        row("a", new Date(2026, 11, 20)),
        row("b", new Date(2026, 11, 20)),
        row("c", new Date(2026, 11, 25)),
      ],
    });

    expect(entries.map((entry) => entry.kind)).toEqual([
      "header",
      "inbox",
      "header",
      "inbox",
      "inbox",
    ]);
    expect(entries[0]).toMatchObject({ dateKey: "2026-12-25" });
  });
});
