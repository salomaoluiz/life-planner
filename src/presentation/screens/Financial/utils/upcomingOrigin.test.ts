import upcomingOriginPath from "./upcomingOrigin";

describe("upcomingOriginPath", () => {
  it("SHOULD open the financing detail of a financing item", () => {
    expect(upcomingOriginPath("FINANCING", "fin-1")).toBe(
      "/financial/financing/detail/fin-1",
    );
  });

  it("SHOULD open the goal detail of a goal item", () => {
    expect(upcomingOriginPath("GOAL", "goal-1")).toBe(
      "/financial/goals/detail/goal-1",
    );
  });

  it("SHOULD open the reinvestment settings of a reinvestment item", () => {
    expect(upcomingOriginPath("REINVESTMENT", "owner-1")).toBe(
      "/investments/settings",
    );
  });
});
