import {
  buildModalPath,
  fallbackBase,
  isModalName,
  isValidBase,
  MODAL_NAMES,
  screenPath,
  splitModalPath,
  VALID_BASES,
} from "./modalPath";

describe("splitModalPath", () => {
  it.each([
    ["/financial/overview/add_new_transaction", "/financial/overview"],
    ["/add_new_transaction", "/"],
    ["/invite?token=abc", "/"],
    ["/financial/overview/add_new_transaction/?id=1", "/financial/overview"],
    ["/settings/versions", "/settings"],
  ])("SHOULD split %s with the base %s", (path, base) => {
    expect(splitModalPath(path)?.base).toBe(base);
  });

  it.each([
    ["/financial/inbox/inbox_upcoming", "/financial/inbox"],
    ["/inbox_upcoming", "/"],
    [
      "/financial/financing/detail/fin-1/inbox_upcoming",
      "/financial/financing/detail/fin-1",
    ],
    [
      "/financial/goals/detail/goal-1/inbox_upcoming",
      "/financial/goals/detail/goal-1",
    ],
  ])(
    "SHOULD open the Next 12 months modal %s over %s (spec 172)",
    (path, base) => {
      expect(splitModalPath(path)).toMatchObject({
        base,
        modal: "inbox_upcoming",
      });
    },
  );

  it("SHOULD name the modal AND keep the unvalidated base", () => {
    expect(splitModalPath("/foo/add_new_transaction")).toEqual({
      base: "/foo",
      modal: "add_new_transaction",
      rawBase: "/foo",
    });
  });

  it("SHOULD return null WHEN the last segment is not a modal", () => {
    expect(splitModalPath("/financial/overview")).toBeNull();
    expect(splitModalPath("/")).toBeNull();
  });
});

describe("isValidBase", () => {
  it("SHOULD accept exactly the forty-one bases (Routines Points joined in spec 189, Routines Maintenance joined in spec 185, Routines Templates joined in spec 184, Routines Summary joined in spec 183, Routines Overdue joined in spec 179, Routines Week joined in spec 178, Routines Split joined in spec 176, Routines Today joined in spec 174, Routines joined in spec 173, Goals joined in spec 168, Financings joined in spec 167, Inbox and Integrations joined in spec 165, Trips and Compare joined in spec 143, the investments Matrix joined in spec 142, the investments Reviews joined in spec 141, the investments Allocation joined in spec 139, Data sources joined in spec 132, the Finance and Investments History joined in spec 127, the investments Overview joined in spec 110, Settings in spec 113, the stock Lists and Catalog in spec 118, Waste in spec 123)", () => {
    expect(VALID_BASES).toHaveLength(41);
    VALID_BASES.forEach((base) => expect(isValidBase(base)).toBe(true));
    expect(isValidBase("")).toBe(true);
    expect(isValidBase("/stock/")).toBe(true);
  });

  it("SHOULD accept the detail of a financing as a base (spec 167)", () => {
    expect(isValidBase("/financial/financing")).toBe(true);
    expect(isValidBase("/financial/financing/detail/financing-1")).toBe(true);
    expect(isValidBase("/financial/financing/detail/financing-1/extra")).toBe(
      false,
    );
    expect(isValidBase("/financial/financing/financing_form")).toBe(false);
    expect(
      splitModalPath(
        "/financial/financing/detail/financing-1/financing_actions",
      ),
    ).toMatchObject({
      base: "/financial/financing/detail/financing-1",
      modal: "financing_actions",
    });
    expect(splitModalPath("/financial/financing/financing_form")).toMatchObject(
      { base: "/financial/financing", modal: "financing_form" },
    );
  });

  it("SHOULD accept the goals list AND the detail of a goal as a base (spec 168)", () => {
    expect(isValidBase("/financial/goals")).toBe(true);
    expect(isValidBase("/financial/goals/detail/goal-1")).toBe(true);
    expect(isValidBase("/financial/goals/detail/goal-1/extra")).toBe(false);
    expect(isValidBase("/financial/goals/goal_form")).toBe(false);
    expect(
      splitModalPath("/financial/goals/detail/goal-1/goal_form"),
    ).toMatchObject({
      base: "/financial/goals/detail/goal-1",
      modal: "goal_form",
    });
    expect(splitModalPath("/financial/goals/goal_form")).toMatchObject({
      base: "/financial/goals",
      modal: "goal_form",
    });
  });

  it("SHOULD accept /integrations as a modal base (spec 165)", () => {
    expect(isValidBase("/integrations")).toBe(true);
    expect(isValidBase("/integrations/extra")).toBe(false);
    expect(splitModalPath("/integrations/api_token_create")).toMatchObject({
      base: "/integrations",
      modal: "api_token_create",
    });
  });

  it("SHOULD accept the detail of an asset as a base (spec 102)", () => {
    expect(isValidBase("/investments/asset/asset-1")).toBe(true);
    expect(isValidBase("/investments/asset/asset-1/")).toBe(true);
    expect(isValidBase("/investments/asset/asset-1/extra")).toBe(false);
    expect(isValidBase("/investments/investment_asset")).toBe(false);
    expect(
      splitModalPath("/investments/asset/asset-1/investment_operation"),
    ).toMatchObject({
      base: "/investments/asset/asset-1",
      modal: "investment_operation",
    });
  });

  it("SHOULD accept the detail of a trip as a base (spec 143)", () => {
    expect(isValidBase("/travel/trip/trip-1")).toBe(true);
    expect(isValidBase("/travel/trip/trip-1/extra")).toBe(false);
    expect(isValidBase("/travel/trip/trip-1/report")).toBe(true);
    expect(isValidBase("/travel/compare")).toBe(true);
    expect(isValidBase("/travel/trip/trip-1/checklist")).toBe(true);
    expect(isValidBase("/travel/checklist-templates")).toBe(true);
    expect(isValidBase("/travel/trip/trip-1/packing")).toBe(true);
    expect(isValidBase("/travel/packing-templates")).toBe(true);
    expect(isValidBase("/travel/travel_trip_form")).toBe(false);
    expect(isValidBase("/routines")).toBe(true);
    expect(isValidBase("/routines/detail/routine-1")).toBe(true);
    expect(isValidBase("/routines/detail/routine-1/extra")).toBe(false);
    expect(isValidBase("/routines/tasks/task-1/history")).toBe(true);
    expect(isValidBase("/routines/tasks/task-1")).toBe(false);
    expect(isValidBase("/routines/tasks/task-1/history/extra")).toBe(false);
    expect(
      splitModalPath("/routines/tasks/task-1/history/routines_skip"),
    ).toMatchObject({
      base: "/routines/tasks/task-1/history",
      modal: "routines_skip",
    });
    expect(isValidBase("/routines/today")).toBe(true);
    expect(isValidBase("/routines/week")).toBe(true);
    expect(isValidBase("/routines/summary")).toBe(true);
    expect(isValidBase("/routines/maintenance")).toBe(true);
    expect(
      splitModalPath("/routines/maintenance/routines_mark_done"),
    ).toMatchObject({
      base: "/routines/maintenance",
      modal: "routines_mark_done",
    });
    expect(isValidBase("/routines/routines_routine_form")).toBe(false);
    expect(splitModalPath("/routines/today/routines_skip")).toMatchObject({
      base: "/routines/today",
      modal: "routines_skip",
    });
    expect(
      splitModalPath("/routines/detail/routine-1/routines_task_form"),
    ).toMatchObject({
      base: "/routines/detail/routine-1",
      modal: "routines_task_form",
    });
    expect(
      splitModalPath("/travel/trip/trip-1/travel_trip_form"),
    ).toMatchObject({ base: "/travel/trip/trip-1", modal: "travel_trip_form" });
  });

  it.each(["/foo", "/financial/account", "/financial"])(
    "SHOULD reject %s",
    (base) => {
      expect(isValidBase(base)).toBe(false);
    },
  );
});

describe("buildModalPath", () => {
  it("SHOULD join base AND modal", () => {
    expect(buildModalPath("/", "quick_add")).toBe("/quick_add");
    expect(buildModalPath("/stock", "quick_add")).toBe("/stock/quick_add");
    expect(buildModalPath("/stock/", "quick_add")).toBe("/stock/quick_add");
  });
});

it("SHOULD open routines_notices over the routine detail, never as the dynamic detail route (spec 180)", () => {
  expect(splitModalPath("/routines/detail/abc/routines_notices")).toEqual({
    base: "/routines/detail/abc",
    modal: "routines_notices",
    rawBase: "/routines/detail/abc",
  });
});

describe("fallbackBase", () => {
  it("SHOULD keep a valid base AND fall back to Home otherwise", () => {
    expect(fallbackBase({ modal: "add_new_account", rawBase: "/stock" })).toBe(
      "/stock",
    );
    expect(
      fallbackBase({ modal: "add_new_account", rawBase: "/financial/account" }),
    ).toBe("/");
  });

  it("SHOULD put the invite over Family WHEN it has no base", () => {
    expect(fallbackBase({ modal: "invite", rawBase: "/" })).toBe("/family");
  });
});

it("SHOULD have 111 unique modal names", () => {
  // Spec 179 added routines_skip_all, spec 180 routines_notices, spec 184 routines_new, routines_add_template,
  // routines_save_template and routines_template_edit, spec 185 routines_rooms and routines_mark_done,
  // spec 186 routines_mark_stock, spec 187 routines_link_expenses, spec 189 routines_points_goal, routines_points_settings,
  // routines_redeem and routines_reward_form, spec 190 routines_comments, spec 191 routines_goal_entries.
  expect(MODAL_NAMES).toHaveLength(113);
  expect(new Set(MODAL_NAMES).size).toBe(113);
});

describe("screenPath", () => {
  it("SHOULD drop the modal segment AND keep plain paths", () => {
    expect(screenPath("/financial/cards/invoice_detail")).toBe(
      "/financial/cards",
    );
    expect(screenPath("/financial/cards")).toBe("/financial/cards");
    expect(screenPath("/quick_add")).toBe("/");
  });
});

it("SHOULD accept a modal opened over the investments Overview AND keep the asset list base (spec 110)", () => {
  expect(isValidBase("/investments/overview")).toBe(true);
  expect(isValidBase("/investments")).toBe(true);
  expect(
    splitModalPath("/investments/overview/investment_asset"),
  ).toMatchObject({ base: "/investments/overview", modal: "investment_asset" });
  expect(buildModalPath("/investments/overview", "investment_asset")).toBe(
    "/investments/overview/investment_asset",
  );
});

it("SHOULD accept the detail of a shopping list as a modal base (spec 118)", () => {
  expect(isValidBase("/stock/list/abc")).toBe(true);
  expect(isValidBase("/stock/list/abc/extra")).toBe(false);
  expect(isValidBase("/stock/purchases/abc")).toBe(true);
  expect(isValidBase("/stock/purchases/abc/extra")).toBe(false);
});

describe("Routines templates (spec 184)", () => {
  it("SHOULD split the rename modal over /routines/templates", () => {
    expect(
      splitModalPath("/routines/templates/routines_template_edit"),
    ).toEqual({
      base: "/routines/templates",
      modal: "routines_template_edit",
      rawBase: "/routines/templates",
    });
    expect(
      buildModalPath("/routines/templates", "routines_template_edit"),
    ).toBe("/routines/templates/routines_template_edit");
  });

  it("SHOULD open the new routine modal over the list AND the add and save modals over a routine", () => {
    expect(splitModalPath("/routines/routines_new")?.base).toBe("/routines");
    expect(
      splitModalPath("/routines/detail/r-1/routines_add_template")?.base,
    ).toBe("/routines/detail/r-1");
    expect(
      splitModalPath("/routines/detail/r-1/routines_save_template")?.modal,
    ).toBe("routines_save_template");
    expect(isValidBase("/routines/detail/r-1")).toBe(true);
  });
});

describe("spec 185 routine modals", () => {
  it.each(["routines_rooms", "routines_mark_done"] as const)(
    "SHOULD name %s a modal AND build its static path over a routines base",
    (name) => {
      expect(isModalName(name)).toBe(true);
      expect(buildModalPath("/routines/today", name)).toBe(
        `/routines/today/${name}`,
      );
    },
  );

  it("SHOULD split the static paths over Today AND over the detail of a routine", () => {
    expect(splitModalPath("/routines/today/routines_rooms")).toEqual(
      expect.objectContaining({
        base: "/routines/today",
        modal: "routines_rooms",
      }),
    );
    expect(splitModalPath("/routines/detail/abc/routines_mark_done")).toEqual(
      expect.objectContaining({
        base: "/routines/detail/abc",
        modal: "routines_mark_done",
      }),
    );
  });
});

describe("spec 186 routine modal", () => {
  it("SHOULD name routines_mark_stock a modal AND build its static path over every routines base", () => {
    expect(isModalName("routines_mark_stock")).toBe(true);
    expect(buildModalPath("/routines/today", "routines_mark_stock")).toBe(
      "/routines/today/routines_mark_stock",
    );
    expect(splitModalPath("/routines/detail/abc/routines_mark_stock")).toEqual(
      expect.objectContaining({
        base: "/routines/detail/abc",
        modal: "routines_mark_stock",
      }),
    );
  });
});

describe("spec 187 routine modal", () => {
  it("SHOULD name routines_link_expenses a modal AND build its static path over the routine detail", () => {
    expect(isModalName("routines_link_expenses")).toBe(true);
    expect(
      buildModalPath("/routines/detail/abc", "routines_link_expenses"),
    ).toBe("/routines/detail/abc/routines_link_expenses");
    expect(
      splitModalPath("/routines/detail/abc/routines_link_expenses"),
    ).toEqual(
      expect.objectContaining({
        base: "/routines/detail/abc",
        modal: "routines_link_expenses",
      }),
    );
  });
});
