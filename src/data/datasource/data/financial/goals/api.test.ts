import { ApiBusinessError, GoalRefused } from "@domain/entities/errors";
import { api as http } from "@infrastructure/api";

import goalApi from "./api";

jest.mock("@infrastructure/api", () => ({
  api: { delete: jest.fn(), get: jest.fn(), patch: jest.fn(), post: jest.fn() },
}));

const mockedHttp = jest.mocked(http);
const form = {
  deadlineMonth: "2027-06",
  name: "Printer",
  owner: "USER" as const,
  ownerId: "owner-1",
  sources: [{ accountId: "account-1", kind: "ACCOUNT" as const }],
  target: 300000,
};

beforeEach(() => jest.clearAllMocks());

it("SHOULD list with the owners AND the status", async () => {
  mockedHttp.get.mockResolvedValueOnce({ items: [], totals: {} });

  await goalApi.list({ ownerIds: ["o1", "o2"], status: "ARCHIVED" });

  expect(mockedHttp.get).toHaveBeenCalledWith(
    "/v1/finance/goals?ownerId=o1&ownerId=o2&status=ARCHIVED",
  );
});

it("SHOULD answer an empty list without a request WHEN there is no owner", async () => {
  const list = await goalApi.list({ ownerIds: [], status: "ACTIVE" });

  expect(list.items).toEqual([]);
  expect(list.tripGoals).toEqual([]);
  expect(list.totals.saved).toBe(0);
  expect(mockedHttp.get).not.toHaveBeenCalled();
});

it("SHOULD read one goal", async () => {
  mockedHttp.get.mockResolvedValueOnce({ goal: {}, months: [], plan: [] });

  await goalApi.get({ id: "g1" });

  expect(mockedHttp.get).toHaveBeenCalledWith("/v1/finance/goals/g1");
});

it("SHOULD create, preview, update AND delete on the goal routes", async () => {
  mockedHttp.post.mockResolvedValue({});
  mockedHttp.patch.mockResolvedValue({});

  await goalApi.create(form);
  await goalApi.preview({ ...form, goalId: "g1" });
  await goalApi.update({ archived: true, id: "g1" });
  await goalApi.delete({ id: "g1" });

  expect(mockedHttp.post).toHaveBeenNthCalledWith(1, "/v1/finance/goals", form);
  expect(mockedHttp.post).toHaveBeenNthCalledWith(
    2,
    "/v1/finance/goals/preview",
    { ...form, goalId: "g1" },
  );
  expect(mockedHttp.patch).toHaveBeenCalledWith("/v1/finance/goals/g1", {
    archived: true,
  });
  expect(mockedHttp.delete).toHaveBeenCalledWith("/v1/finance/goals/g1");
});

describe("422 codes", () => {
  it.each([
    ["GOAL_NAME_TAKEN"],
    ["GOAL_SOURCE_INVALID"],
    ["GOAL_ORIGIN_INVALID"],
    ["GOAL_ORIGIN_IS_SOURCE"],
    ["GOAL_DEADLINE_INVALID"],
    ["GOAL_SOURCES_REQUIRED"],
  ])("SHOULD map %s to a GoalRefused with that reason", async (code) => {
    mockedHttp.post.mockRejectedValueOnce(new ApiBusinessError(code, 422));

    await expect(goalApi.create(form)).rejects.toMatchObject({
      reason: code,
    });
  });

  it("SHOULD keep an unnamed 422 out of GoalRefused", async () => {
    mockedHttp.post.mockRejectedValueOnce(
      new ApiBusinessError("something else", 422),
    );

    await expect(goalApi.create(form)).rejects.not.toBeInstanceOf(GoalRefused);
  });
});
