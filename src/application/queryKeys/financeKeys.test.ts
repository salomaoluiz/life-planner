import { financeKeys } from "./financeKeys";
import { routineKeys } from "./routineKeys";

function startsWith(key: string[], prefix: string[]) {
  return prefix.every((part, index) => key[index] === part);
}

describe("financeKeys", () => {
  it("SHOULD nest a month list under the prefix of every month list", () => {
    expect(
      startsWith(
        financeKeys.transactions.list("2026-11"),
        financeKeys.transactions.list(),
      ),
    ).toBe(true);
  });

  it("SHOULD keep the forms' raw use-case output apart from the composed list shape", () => {
    expect(
      startsWith(
        financeKeys.transactions.list("2026-11"),
        financeKeys.transactions.raw(),
      ),
    ).toBe(false);
    expect(
      startsWith(
        financeKeys.transactions.raw(),
        financeKeys.transactions.list(),
      ),
    ).toBe(false);
    expect(
      startsWith(
        financeKeys.transactions.raw(),
        financeKeys.transactions.all(),
      ),
    ).toBe(true);
  });

  it.each(["screen", "home"] as const)(
    "SHOULD select the %s balances and summary of a month by the month prefix",
    (scope) => {
      expect(
        startsWith(
          financeKeys.dailyBalances.ofMonth("2026-11", scope, "owner-1"),
          financeKeys.dailyBalances.monthPrefix("2026-11"),
        ),
      ).toBe(true);
      expect(
        startsWith(
          financeKeys.summary.ofMonth("2026-11", scope, "owner-1"),
          financeKeys.summary.monthPrefix("2026-11"),
        ),
      ).toBe(true);
      expect(
        startsWith(
          financeKeys.summary.ofMonth("2026-10", scope),
          financeKeys.summary.monthPrefix("2026-11"),
        ),
      ).toBe(false);
    },
  );

  it("SHOULD list the 17 finance prefixes plus the routine expenses prefix the finance invalidation clears (spec 187)", () => {
    const roots = financeKeys.invalidationRoots();
    const financeRoots = roots.filter((root) => root[0] === "finance");

    expect(roots).toHaveLength(18);
    expect(financeRoots).toHaveLength(17);
    financeRoots.forEach((root) =>
      expect(startsWith(root, financeKeys.all())).toBe(true),
    );
    expect(roots).toContainEqual(routineKeys.expensesAll());
  });

  it("SHOULD list the finance lists a routine write refreshes (spec 187)", () => {
    expect(financeKeys.financeListKeys()).toEqual([
      financeKeys.transactions.all(),
      financeKeys.transactionsFiltered.all(),
    ]);
  });

  it("SHOULD keep the inbox list and count under the inbox prefix (spec 165)", () => {
    expect(
      startsWith(financeKeys.inbox.list("owner-1"), financeKeys.inbox.all()),
    ).toBe(true);
    expect(
      startsWith(financeKeys.inbox.count("owner-1"), financeKeys.inbox.all()),
    ).toBe(true);
    expect(
      startsWith(financeKeys.inbox.count("owner-1"), financeKeys.inbox.list()),
    ).toBe(false);
  });
});
