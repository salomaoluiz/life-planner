import { ideaBlockerLabelKey } from "./ideaBlockers";

it("SHOULD localize each blocker kind with its count (spec 164 FR 18)", () => {
  expect(ideaBlockerLabelKey({ count: 3, kind: "EXPENSES" })).toBe(
    "travel.idea.blockers.EXPENSES_other",
  );
  expect(ideaBlockerLabelKey({ count: 1, kind: "BUDGET" })).toBe(
    "travel.idea.blockers.BUDGET_one",
  );
  expect(ideaBlockerLabelKey({ count: 2, kind: "SAVINGS_GOAL" })).toBe(
    "travel.idea.blockers.SAVINGS_GOAL_other",
  );
});
