import { toLedgerLines } from "./ledgerLines";

function lines(items: Parameters<typeof toLedgerLines>[0]) {
  return toLedgerLines(items, t as never, "en-US");
}

function t(key: string, params?: Record<string, unknown>) {
  return `${key}${params ? JSON.stringify(params) : ""}`;
}

it("SHOULD read an earned line as +N with the task, routine, weight AND who it covered", () => {
  const [line] = lines([
    {
      coveredUserName: "Ana",
      date: "2026-12-24",
      kind: "EARNED",
      points: 35,
      routineName: "House",
      taskId: "t-1",
      taskName: "Bathroom",
      weight: 4,
    },
  ]);

  expect(line.pointsText).toBe("+35");
  expect(line.tone).toBe("income");
  expect(line.title).toContain('"task":"Bathroom"');
  expect(line.title).toContain("tasks.form.weight.4");
  expect(line.subtitle).toContain('"name":"Ana"');
  expect(line.date).toBe("24 dec");
});

it("SHOULD show a request in amber, a confirmed one as a red minus AND a refused or cancelled one struck as 0", () => {
  const base = { date: "2026-12-20", kind: "REDEMPTION" as const, points: 120 };
  const [requested, confirmed, refused, cancelled] = lines([
    { ...base, rewardName: "A", status: "REQUESTED" },
    { ...base, resolvedByName: "Ana", rewardName: "B", status: "CONFIRMED" },
    { ...base, rewardName: "C", status: "REFUSED" },
    { ...base, rewardName: "D", status: "CANCELLED" },
  ]);

  expect(requested).toMatchObject({ pointsText: "−120", tone: "warning" });
  expect(requested.subtitle).toBe("routines.points.ledger.requested");
  expect(confirmed).toMatchObject({ pointsText: "−120", tone: "expense" });
  expect(confirmed.subtitle).toBe("routines.points.ledger.confirmed · Ana");
  expect(refused).toMatchObject({ pointsText: "0", struck: true });
  expect(cancelled).toMatchObject({ pointsText: "0", struck: true });
});
