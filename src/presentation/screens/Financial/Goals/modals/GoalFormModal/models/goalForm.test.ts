import { detail } from "../../../mocks/goal.mocks";
import {
  addSource,
  createInitialState,
  GoalFormState,
  isSameState,
  MAX_SOURCES,
  sourceFromAccount,
  sourceFromAsset,
  stateFromDetail,
  toFormParams,
  validate,
} from "./goalForm";

const TODAY = "2026-12-03";

function valid() {
  return {
    ...createInitialState({ originAccountId: "origin", ownerId: "owner-1" }),
    deadlineText: "2027-06",
    name: " Printer ",
    sources: [{ ...sourceFromAccount({ id: "savings", type: "SAVINGS" }) }],
    targetCents: 300000,
  };
}

it("SHOULD start empty with the item on day 1, the default icon AND the favorite origin", () => {
  const state = createInitialState({
    originAccountId: "fav",
    ownerId: "owner-1",
  });

  expect(state).toMatchObject({
    itemDayText: "1",
    name: "",
    originAccountId: "fav",
    ownerId: "owner-1",
    sources: [],
    targetCents: 0,
  });
  expect(createInitialState({ ownerId: "o" }).originAccountId).toBe("");
});

it("SHOULD default a checking account to since start AND the others to the whole balance", () => {
  expect(sourceFromAccount({ id: "a", type: "CHECKING" }).mode).toBe(
    "SINCE_START",
  );
  expect(sourceFromAccount({ id: "a", type: "SAVINGS" }).mode).toBe(
    "WHOLE_BALANCE",
  );
  expect(sourceFromAsset("asset-1")).toMatchObject({
    assetId: "asset-1",
    kind: "ASSET",
    mode: "WHOLE_BALANCE",
  });
});

it("SHOULD accept a valid form", () => {
  expect(validate(valid(), TODAY)).toEqual({});
});

it("SHOULD refuse an empty name, a missing amount AND a bad item day", () => {
  const errors = validate(
    { ...valid(), itemDayText: "32", name: " ", targetCents: 0 },
    TODAY,
  );

  expect(errors.name).toBe("financial.goals.form.errorName");
  expect(errors.target).toBe("financial.goals.form.errorTarget");
  expect(errors.day).toBe("financial.goals.form.errorDay");
  expect(validate({ ...valid(), targetCents: 10000000001 }, TODAY).target).toBe(
    "financial.goals.form.errorTarget",
  );
  expect(validate({ ...valid(), itemDayText: "1.5" }, TODAY).day).toBe(
    "financial.goals.form.errorDay",
  );
});

it("SHOULD accept the current month AND 30 years ahead but refuse a past month or 31 years", () => {
  function deadline(value: string) {
    return validate({ ...valid(), deadlineText: value }, TODAY).deadline;
  }

  expect(deadline("2026-12")).toBeUndefined();
  expect(deadline("2056-12")).toBeUndefined();
  expect(deadline("2026-11")).toBe("financial.goals.form.errorDeadline");
  expect(deadline("2057-01")).toBe("financial.goals.form.errorDeadline");
  expect(deadline("2027-13")).toBe("financial.goals.form.errorDeadline");
  expect(deadline("")).toBe("financial.goals.form.errorDeadline");
});

it("SHOULD require from 1 to 10 sources AND refuse an origin that is a source", () => {
  expect(validate({ ...valid(), sources: [] }, TODAY).sources).toBe(
    "financial.goals.form.errorSources",
  );
  expect(
    validate(
      {
        ...valid(),
        sources: Array.from({ length: MAX_SOURCES + 1 }, (_, index) =>
          sourceFromAccount({ id: `a${index}` }),
        ),
      },
      TODAY,
    ).sources,
  ).toBe("financial.goals.form.errorSources");
  expect(
    validate({ ...valid(), originAccountId: "savings" }, TODAY).sources,
  ).toBe("financial.goals.errors.originIsSource");
});

it("SHOULD stop adding sources at the maximum", () => {
  let state: GoalFormState = { ...valid(), sources: [] };

  for (let index = 0; index < MAX_SOURCES + 2; index += 1) {
    state = addSource(state, sourceFromAccount({ id: `a${index}` }));
  }

  expect(state.sources).toHaveLength(MAX_SOURCES);
});

it("SHOULD build the params with the trimmed name, the cap or null AND no origin as null", () => {
  const state = valid();
  const params = toFormParams({
    ...state,
    originAccountId: "",
    sources: [
      { ...state.sources[0], capCents: 1000000 },
      { ...sourceFromAsset("asset-1") },
    ],
  });

  expect(params).toMatchObject({
    deadlineMonth: "2027-06",
    itemDay: 1,
    name: "Printer",
    notes: null,
    originAccountId: null,
    target: 300000,
  });
  expect(params.sources).toEqual([
    {
      accountId: "savings",
      cap: 1000000,
      kind: "ACCOUNT",
      mode: "WHOLE_BALANCE",
    },
    { assetId: "asset-1", cap: null, kind: "ASSET" },
  ]);
  expect(toFormParams({ ...state, notes: " scanner " }).notes).toBe("scanner");
});

it("SHOULD read a goal into the form AND tell a change from the same state", () => {
  const state = stateFromDetail(detail);

  expect(state).toMatchObject({
    deadlineText: "2027-12",
    itemDayText: "5",
    name: "Emergency",
    originAccountId: "account-1",
    targetCents: 3000000,
  });
  expect(state.sources[0]).toMatchObject({
    accountId: "account-2",
    capCents: 1000000,
    kind: "ACCOUNT",
    mode: "WHOLE_BALANCE",
  });
  expect(state.sources[1]).toMatchObject({ assetId: "asset-1", kind: "ASSET" });
  expect(isSameState(state, stateFromDetail(detail))).toBe(true);
  expect(isSameState(state, { ...state, name: "Other" })).toBe(false);
  expect(
    isSameState(state, {
      ...state,
      sources: state.sources.map((source) => ({ ...source, capCents: 1 })),
    }),
  ).toBe(false);
});

it("SHOULD read a goal without icon, color, notes or origin with the defaults", () => {
  const state = stateFromDetail({
    ...detail,
    color: null,
    icon: null,
    notes: "n",
    originAccountId: null,
  });

  expect(state).toMatchObject({ notes: "n", originAccountId: "" });
  expect(state.icon).not.toBe("");
  expect(state.tint).toMatch(/^#/);
});
