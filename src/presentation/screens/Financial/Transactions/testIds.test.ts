import transactionsTestIds from "./testIds";

it("SHOULD NOT repeat a test id", () => {
  const ids = Object.values(transactionsTestIds).map((id) =>
    typeof id === "function" ? id("sample") : id,
  );

  expect(new Set(ids).size).toBe(ids.length);
});

it("SHOULD build the routine chip ids of spec 187", () => {
  expect(transactionsTestIds.routineChip("t-1")).toBe(
    "finance.transaction.routineChip.t-1",
  );
  expect(transactionsTestIds.transactionDetailRoutine).toBe(
    "finance.transactionDetail.routine",
  );
});
