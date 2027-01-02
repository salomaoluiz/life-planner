import {
  ApiBusinessError,
  RoutineExpenseRowPaid,
  RoutineRefused,
  RoutineStale,
} from "@domain/entities/errors";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { api } from "@infrastructure/api";

import { routineApi } from "./routineApi";

jest.mock("@infrastructure/api", () => ({
  api: {
    delete: jest.fn(),
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
  },
}));

const item = {
  id: "r-1",
  name: "House",
  owner: { id: "u-1", name: "", type: "USER" },
};

beforeEach(() => jest.clearAllMocks());

it("SHOULD list with the owner, the archived flag AND the cursor", async () => {
  jest
    .mocked(api.get)
    .mockResolvedValue({ counts: { active: 1, archived: 0 }, items: [item] });

  const page = await routineApi.getRoutines({
    archived: true,
    cursor: "a b",
    ownerId: "o-1",
  });

  expect(api.get).toHaveBeenCalledWith(
    "/v1/routines?archived=true&cursor=a%20b&ownerId=o-1",
  );
  expect(page.items[0].id).toBe("r-1");
});

it("SHOULD list without a query string", async () => {
  jest.mocked(api.get).mockResolvedValue({ items: [] });

  await routineApi.getRoutines({});

  expect(api.get).toHaveBeenCalledWith("/v1/routines");
});

it("SHOULD read the detail of a routine", async () => {
  jest.mocked(api.get).mockResolvedValue({ item, tasks: [] });

  const detail = await routineApi.getRoutine("r-1");

  expect(api.get).toHaveBeenCalledWith("/v1/routines/r-1");
  expect(detail.item.name).toBe("House");
});

it("SHOULD create a routine", async () => {
  jest.mocked(api.post).mockResolvedValue({ item });
  const body = {
    name: "House",
    ownerId: "u-1",
    ownerType: OwnerType.USER,
  };

  const created = await routineApi.createRoutine(body);

  expect(api.post).toHaveBeenCalledWith("/v1/routines", body);
  expect(created.id).toBe("r-1");
});

it("SHOULD patch a routine without the id in the body", async () => {
  jest.mocked(api.patch).mockResolvedValue({ item });

  await routineApi.updateRoutine({ archived: true, id: "r-1" });

  expect(api.patch).toHaveBeenCalledWith("/v1/routines/r-1", {
    archived: true,
  });
});

it("SHOULD delete a routine AND a task on their own paths", async () => {
  await routineApi.deleteRoutine("r-1");
  await routineApi.deleteRoutineTask("t-1");

  expect(api.delete).toHaveBeenCalledWith("/v1/routines/r-1");
  expect(api.delete).toHaveBeenCalledWith("/v1/routines/tasks/t-1");
});

it("SHOULD create AND patch a task", async () => {
  jest
    .mocked(api.post)
    .mockResolvedValue({ item: { id: "t-1", routineId: "r-1" } });
  jest
    .mocked(api.patch)
    .mockResolvedValue({ item: { id: "t-1", routineId: "r-1" } });

  const created = await routineApi.createRoutineTask({
    frequency: { kind: "ONCE" },
    name: "x",
    routineId: "r-1",
    startDate: "2026-12-28",
    time: { kind: "ANY" },
  });
  await routineApi.updateRoutineTask({ archived: false, id: "t-1" });

  expect(api.post).toHaveBeenCalledWith(
    "/v1/routines/r-1/tasks",
    expect.not.objectContaining({ routineId: "r-1" }),
  );
  expect(api.patch).toHaveBeenCalledWith("/v1/routines/tasks/t-1", {
    archived: false,
  });
  expect(created.id).toBe("t-1");
});

it("SHOULD send the rotation on create AND keep rotation null on update (spec 175)", async () => {
  jest
    .mocked(api.post)
    .mockResolvedValue({ item: { id: "t-1", routineId: "r-1" } });
  jest
    .mocked(api.patch)
    .mockResolvedValue({ item: { id: "t-1", routineId: "r-1" } });

  await routineApi.createRoutineTask({
    assigneeIds: [],
    frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
    name: "x",
    rotation: { memberIds: ["u-1", "u-2"], startMemberId: "u-2", unit: "WEEK" },
    routineId: "r-1",
    startDate: "2026-12-28",
    time: { kind: "ANY" },
  });
  await routineApi.updateRoutineTask({
    assigneeIds: ["u-1"],
    id: "t-1",
    rotation: null,
  });
  await routineApi.updateRoutineTask({ id: "t-1", name: "y" });

  expect(api.post).toHaveBeenCalledWith(
    "/v1/routines/r-1/tasks",
    expect.objectContaining({
      assigneeIds: [],
      rotation: {
        memberIds: ["u-1", "u-2"],
        startMemberId: "u-2",
        unit: "WEEK",
      },
    }),
  );
  expect(api.patch).toHaveBeenNthCalledWith(1, "/v1/routines/tasks/t-1", {
    assigneeIds: ["u-1"],
    rotation: null,
  });
  expect(api.patch).toHaveBeenNthCalledWith(2, "/v1/routines/tasks/t-1", {
    name: "y",
  });
});

function refusal(code: string, statusCode = 422) {
  return new ApiBusinessError("refused", statusCode, {}, { code });
}

describe("errors", () => {
  it("SHOULD map a 422 code to a RoutineRefused", async () => {
    jest.mocked(api.post).mockRejectedValue(refusal("ROUTINE_NAME_TAKEN"));

    await expect(
      routineApi.createRoutine({
        name: "x",
        ownerId: "u",
        ownerType: OwnerType.USER,
      }),
    ).rejects.toMatchObject({
      routineCode: "ROUTINE_NAME_TAKEN",
    });
    await expect(
      routineApi.createRoutine({
        name: "x",
        ownerId: "u",
        ownerType: OwnerType.USER,
      }),
    ).rejects.toBeInstanceOf(RoutineRefused);
  });

  it.each([
    "ROTATION_MEMBER_DUPLICATED",
    "ROTATION_MEMBER_NOT_MEMBER",
    "ROTATION_MEMBERS_COUNT",
    "ROTATION_NOT_ALLOWED",
    "ROTATION_START_INVALID",
    "ROTATION_UNIT_INVALID",
    "ROTATION_WITH_ASSIGNEES",
  ])("SHOULD map the rotation code %s (spec 175)", async (code) => {
    jest.mocked(api.patch).mockRejectedValue(refusal(code));

    await expect(
      routineApi.updateRoutineTask({ id: "t-1", name: "x" }),
    ).rejects.toMatchObject({ routineCode: code });
  });

  it("SHOULD NOT map an unknown code", async () => {
    jest.mocked(api.delete).mockRejectedValue(refusal("SOMETHING_ELSE"));

    await expect(routineApi.deleteRoutine("r")).rejects.not.toBeInstanceOf(
      RoutineRefused,
    );
  });
  it("SHOULD map a 409 code to a RoutineRefused", async () => {
    jest.mocked(api.delete).mockRejectedValue(refusal("TASK_LIMIT", 409));

    await expect(routineApi.deleteRoutine("r")).rejects.toBeInstanceOf(
      RoutineRefused,
    );
  });

  it("SHOULD NOT map a business error without a body", async () => {
    jest
      .mocked(api.delete)
      .mockRejectedValue(new ApiBusinessError("refused", 422, {}, undefined));

    await expect(routineApi.deleteRoutine("r")).rejects.not.toBeInstanceOf(
      RoutineRefused,
    );
  });

  it("SHOULD NOT map a non-string code", async () => {
    jest
      .mocked(api.delete)
      .mockRejectedValue(
        new ApiBusinessError("refused", 422, {}, { code: 12 }),
      );

    await expect(routineApi.deleteRoutine("r")).rejects.not.toBeInstanceOf(
      RoutineRefused,
    );
  });

  it("SHOULD route a failure of every datasource call through the error handler", async () => {
    const failure = new Error("boom");

    jest.mocked(api.get).mockRejectedValue(failure);
    jest.mocked(api.post).mockRejectedValue(failure);
    jest.mocked(api.patch).mockRejectedValue(failure);
    jest.mocked(api.delete).mockRejectedValue(failure);

    await expect(routineApi.getRoutine("r")).rejects.toThrow();
    await expect(routineApi.getRoutines({})).rejects.toThrow();
    await expect(
      routineApi.createRoutineTask({
        frequency: { kind: "ONCE" },
        name: "x",
        routineId: "r",
        startDate: "2026-12-28",
        time: { kind: "ANY" },
      }),
    ).rejects.toThrow();
    await expect(
      routineApi.updateRoutine({ archived: true, id: "r" }),
    ).rejects.toThrow();
    await expect(
      routineApi.updateRoutineTask({ archived: true, id: "t" }),
    ).rejects.toThrow();
    await expect(routineApi.deleteRoutineTask("t")).rejects.toThrow();
  });
});

describe("marks and the day (spec 174)", () => {
  const occurrence = {
    dueDate: "2026-12-21",
    mark: null,
    routineId: "r-1",
    state: "PENDING",
    task: { assigneeIds: [], frequencyKind: "INTERVAL", name: "Dishes" },
    taskId: "t-1",
  };

  it("SHOULD read a day with its date AND owner in the query", async () => {
    jest.mocked(api.get).mockResolvedValue({
      date: "2026-12-22",
      items: [occurrence],
      today: "x",
    });

    const day = await routineApi.getDay({ date: "2026-12-22", ownerId: "o-1" });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/day?date=2026-12-22&ownerId=o-1",
    );
    expect(day.items[0].taskId).toBe("t-1");
  });

  it("SHOULD read today without a query string", async () => {
    jest.mocked(api.get).mockResolvedValue({ date: "d", today: "d" });

    await routineApi.getDay({});

    expect(api.get).toHaveBeenCalledWith("/v1/routines/day");
  });

  it("SHOULD put a mark on the task and due date AND map the occurrence", async () => {
    jest.mocked(api.put).mockResolvedValue({
      item: {
        ...occurrence,
        mark: { id: "m-1", markedAt: "x", status: "DONE" },
        state: "DONE",
      },
    });

    const result = await routineApi.setMark({
      dueDate: "2026-12-21",
      input: { doneById: "u-2", status: "DONE" },
      taskId: "t-1",
    });

    expect(api.put).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/marks/2026-12-21",
      { doneById: "u-2", status: "DONE" },
    );
    expect(result.mark?.status).toBe("DONE");
  });

  it("SHOULD delete a mark (undo)", async () => {
    jest.mocked(api.delete).mockResolvedValue(undefined);

    await routineApi.deleteMark({ dueDate: "2026-12-21", taskId: "t-1" });

    expect(api.delete).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/marks/2026-12-21",
    );
  });

  it("SHOULD map WEEK_TARGET_REACHED to a RoutineRefused", async () => {
    jest.mocked(api.put).mockRejectedValue(refusal("WEEK_TARGET_REACHED"));

    await expect(
      routineApi.setMark({
        dueDate: "d",
        input: { status: "DONE" },
        taskId: "t",
      }),
    ).rejects.toMatchObject({ routineCode: "WEEK_TARGET_REACHED" });
  });
});

describe("week read (spec 178)", () => {
  it("SHOULD read the week of an owner AND adapt the people and items", async () => {
    jest.mocked(api.get).mockResolvedValue({
      days: ["2026-12-21"],
      items: [
        {
          dueDate: "2026-12-21",
          routineId: "r",
          rowUserId: "u-1",
          task: {},
          taskId: "t",
        },
      ],
      people: [{ kind: "VIEWER", name: "Alex", userId: "u-1" }],
      showUnassigned: true,
      today: "2026-12-23",
      week: "2026-12-21",
    });

    const result = await routineApi.getRoutineWeek({
      ownerId: "o-1",
      week: "2026-12-21",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/week?ownerId=o-1&week=2026-12-21",
    );
    expect(result.people[0].kind).toBe("VIEWER");
    expect(result.items[0].rowUserId).toBe("u-1");
    expect(result.showUnassigned).toBe(true);
  });

  it("SHOULD read the current week without params", async () => {
    jest.mocked(api.get).mockResolvedValue({ week: "2026-12-21" });

    await routineApi.getRoutineWeek({});

    expect(api.get).toHaveBeenCalledWith("/v1/routines/week");
  });

  it("SHOULD fail with a generic error WHEN the week read fails", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("boom"));

    await expect(
      routineApi.getRoutineWeek({ ownerId: "o-1" }),
    ).rejects.toThrow();
  });
});

describe("home card (spec 181)", () => {
  it("SHOULD read the home with and without owner ids", async () => {
    jest.mocked(api.get).mockResolvedValue({ today: "2026-12-24" });

    const result = await routineApi.getRoutineHome({ ownerIds: ["a", "b"] });

    expect(api.get).toHaveBeenCalledWith("/v1/routines/home?ownerIds=a%2Cb");
    expect(result.today).toBe("2026-12-24");

    await routineApi.getRoutineHome({ ownerIds: [] });

    expect(api.get).toHaveBeenLastCalledWith("/v1/routines/home");
  });

  it("SHOULD wrap a failed home read", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("boom"));

    await expect(routineApi.getRoutineHome({ ownerIds: [] })).rejects.toThrow();
  });
});

describe("overdue and skip batch (spec 179)", () => {
  it("SHOULD read the overdue list with the owner filter", async () => {
    jest.mocked(api.get).mockResolvedValue({ today: "2026-12-24" });

    const result = await routineApi.getRoutineOverdue({ ownerId: "o-1" });

    expect(api.get).toHaveBeenCalledWith("/v1/routines/overdue?ownerId=o-1");
    expect(result.today).toBe("2026-12-24");
  });

  it("SHOULD rethrow a failed overdue read", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("boom"));

    await expect(
      routineApi.getRoutineOverdue({ ownerId: "o-1" }),
    ).rejects.toThrow();
  });

  it("SHOULD return no occurrences WHEN the skip batch answers with no items", async () => {
    jest.mocked(api.post).mockResolvedValue({});

    await expect(
      routineApi.skipTaskMarksBatch({
        dueDates: ["2026-12-21"],
        skipReason: "Sick",
        taskId: "t-1",
      }),
    ).resolves.toEqual([]);
    expect(api.post).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/marks/skip-batch",
      { dueDates: ["2026-12-21"], reason: "Sick", reasonKey: null },
    );
  });

  it("SHOULD read the report AND the person report, omitting empty query values (spec 183)", async () => {
    jest.mocked(api.get).mockResolvedValue({ today: "2026-12-24" });

    const report = await routineApi.getRoutineReport({
      ownerId: "f-1",
      period: "MONTH",
      start: "2026-11-01",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/report?ownerId=f-1&period=MONTH&start=2026-11-01",
    );
    expect(report.today).toBe("2026-12-24");

    await routineApi.getRoutineReport({ period: "WEEK" });

    expect(api.get).toHaveBeenLastCalledWith("/v1/routines/report?period=WEEK");

    const person = await routineApi.getRoutinePersonReport({
      filter: "MISSED",
      period: "WEEK",
      start: "2026-12-21",
      userKey: "fm-abc 1",
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/routines/report/person/fm-abc%201?filter=MISSED&period=WEEK&start=2026-12-21",
    );
    expect(person.today).toBe("2026-12-24");
  });

  it("SHOULD wrap a report error with the datasource name (spec 183)", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("boom"));

    await expect(
      routineApi.getRoutineReport({ period: "WEEK" }),
    ).rejects.toMatchObject({
      context: { datasource: "RoutineDatasource - getRoutineReport" },
    });
    await expect(
      routineApi.getRoutinePersonReport({ period: "WEEK", userKey: "u" }),
    ).rejects.toMatchObject({
      context: { datasource: "RoutineDatasource - getRoutinePersonReport" },
    });
  });

  it("SHOULD read the history of a task with the month AND the period (spec 182)", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValue({ month: "2026-11", today: "2026-12-24" });

    const result = await routineApi.getRoutineTaskHistory({
      month: "2026-11",
      period: "90D",
      taskId: "t-1",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/history?month=2026-11&period=90D",
    );
    expect(result.month).toBe("2026-11");

    await routineApi.getRoutineTaskHistory({ taskId: "t-1" });

    expect(api.get).toHaveBeenLastCalledWith("/v1/routines/tasks/t-1/history");
  });

  it("SHOULD read the notices of a routine, the today preview AND put the mute (spec 180)", async () => {
    jest.mocked(api.get).mockResolvedValue({ muted: true });
    jest.mocked(api.put).mockResolvedValue({ muted: false });

    expect((await routineApi.getRoutineNotices("r-1")).muted).toBe(true);
    expect(api.get).toHaveBeenCalledWith("/v1/routines/r-1/notices");

    jest.mocked(api.get).mockResolvedValue({ items: [] });

    expect(await routineApi.getRoutineNoticesToday()).toEqual({ items: [] });
    expect(api.get).toHaveBeenCalledWith("/v1/routines/notices/today");

    const result = await routineApi.setRoutineNoticesMute({
      muted: false,
      routineId: "r-1",
    });

    expect(api.put).toHaveBeenCalledWith("/v1/routines/r-1/notices", {
      muted: false,
    });
    expect(result.muted).toBe(false);
  });

  it("SHOULD post the dates with the reason AND return the occurrences", async () => {
    jest.mocked(api.post).mockResolvedValue({
      items: [{ dueDate: "2026-12-21", routineId: "r-1", taskId: "t-1" }],
    });

    const result = await routineApi.skipTaskMarksBatch({
      dueDates: ["2026-12-21"],
      skipReasonKey: "TRAVELING",
      taskId: "t-1",
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/marks/skip-batch",
      { dueDates: ["2026-12-21"], reason: null, reasonKey: "TRAVELING" },
    );
    expect(result).toHaveLength(1);
  });

  it("SHOULD turn MARK_NOT_ALLOWED into a RoutineRefused with the reason", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValue(
        new ApiBusinessError(
          "refused",
          422,
          {},
          { code: "MARK_NOT_ALLOWED", details: { reason: "MARKED" } },
        ),
      );

    await expect(
      routineApi.skipTaskMarksBatch({
        dueDates: ["2026-12-21"],
        taskId: "t-1",
      }),
    ).rejects.toMatchObject({
      reason: "MARKED",
      routineCode: "MARK_NOT_ALLOWED",
    });
  });
});

describe("balance and weights (spec 176)", () => {
  it("SHOULD read the balance of a family AND week", async () => {
    jest.mocked(api.get).mockResolvedValue({
      balance: null,
      familyId: "f-1",
      week: { from: "2026-12-21", phase: "PAST", to: "2026-12-27" },
    });

    const result = await routineApi.getBalance({
      familyId: "f-1",
      week: "2026-12-21",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/balance?familyId=f-1&week=2026-12-21",
    );
    expect(result.week.phase).toBe("PAST");
  });

  it("SHOULD read the current week without a week param", async () => {
    jest.mocked(api.get).mockResolvedValue({ familyId: "f-1" });

    await routineApi.getBalance({ familyId: "f-1" });

    expect(api.get).toHaveBeenCalledWith("/v1/routines/balance?familyId=f-1");
  });

  it("SHOULD send the weight on create AND the weight with the guard on update", async () => {
    jest.mocked(api.post).mockResolvedValue({ item: { id: "t-1" } });
    jest.mocked(api.patch).mockResolvedValue({ item: { id: "t-1" } });

    await routineApi.createRoutineTask({
      frequency: { kind: "ONCE" },
      name: "x",
      routineId: "r-1",
      startDate: "2026-12-21",
      time: { kind: "ANY" },
      weight: 4,
    });
    await routineApi.updateRoutineTask({
      assigneeIds: ["u-2"],
      expectedAssigneeIds: ["u-1"],
      id: "t-1",
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/routines/r-1/tasks",
      expect.objectContaining({ weight: 4 }),
    );
    expect(api.patch).toHaveBeenCalledWith("/v1/routines/tasks/t-1", {
      assigneeIds: ["u-2"],
      expectedAssigneeIds: ["u-1"],
    });
  });

  it.each([
    "WEIGHT_INVALID",
    "WEIGHT_NOT_ALLOWED",
    "WEEK_NOT_MONDAY",
    "WEEK_OUT_OF_RANGE",
  ])("SHOULD map %s to a RoutineRefused", async (code) => {
    jest.mocked(api.get).mockRejectedValue(refusal(code));

    await expect(
      routineApi.getBalance({ familyId: "f-1" }),
    ).rejects.toMatchObject({ routineCode: code });
  });

  it("SHOULD map a 409 TASK_ASSIGNEES_CHANGED to a RoutineStale", async () => {
    jest
      .mocked(api.patch)
      .mockRejectedValue(refusal("TASK_ASSIGNEES_CHANGED", 409));

    await expect(
      routineApi.updateRoutineTask({ id: "t-1", weight: 3 }),
    ).rejects.toBeInstanceOf(RoutineStale);
  });
});

describe("swap requests (spec 177)", () => {
  const request = { id: "q-1", kind: "PASS", status: "OPEN" };

  it("SHOULD read the requests of a family", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValue({ incoming: [request], outgoing: [] });

    const result = await routineApi.getSwapRequests({ familyId: "f-1" });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/swap-requests?familyId=f-1",
    );
    expect(result.incoming[0].id).toBe("q-1");
    await routineApi.getSwapRequests({});
    expect(api.get).toHaveBeenLastCalledWith("/v1/routines/swap-requests");
  });

  it("SHOULD send targetUserId null for the whole family AND the counterpart of a swap", async () => {
    jest.mocked(api.post).mockResolvedValue({ item: request });

    await routineApi.createSwapRequest({
      dueDate: "2026-12-25",
      kind: "PASS",
      targetUserId: null,
      taskId: "t-1",
    });
    expect(api.post).toHaveBeenLastCalledWith("/v1/routines/swap-requests", {
      dueDate: "2026-12-25",
      kind: "PASS",
      targetUserId: null,
      taskId: "t-1",
    });

    await routineApi.createSwapRequest({
      dueDate: "2026-12-25",
      kind: "SWAP",
      swapDueDate: "2026-12-26",
      swapTaskId: "t-2",
      targetUserId: "u-2",
      taskId: "t-1",
    });
    expect(api.post).toHaveBeenLastCalledWith(
      "/v1/routines/swap-requests",
      expect.objectContaining({ swapDueDate: "2026-12-26", swapTaskId: "t-2" }),
    );
  });

  it("SHOULD accept with the overrides AND refuse AND cancel", async () => {
    jest.mocked(api.post).mockResolvedValue({
      item: request,
      overrides: [{ dueDate: "2026-12-25", taskId: "t-1", userId: "u-2" }],
    });

    const accepted = await routineApi.acceptSwapRequest("q-1");

    expect(api.post).toHaveBeenLastCalledWith(
      "/v1/routines/swap-requests/q-1/accept",
    );
    expect(accepted.overrides).toHaveLength(1);

    jest.mocked(api.post).mockResolvedValue({ item: request });
    await routineApi.refuseSwapRequest("q-1");
    expect(api.post).toHaveBeenLastCalledWith(
      "/v1/routines/swap-requests/q-1/refuse",
    );
    await routineApi.cancelSwapRequest("q-1");
    expect(api.post).toHaveBeenLastCalledWith(
      "/v1/routines/swap-requests/q-1/cancel",
    );
  });

  it("SHOULD read the swap options AND the turns of a task", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [{ taskId: "t-2" }] });

    const options = await routineApi.getSwapOptions({
      familyId: "f-1",
      userId: "u-2",
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/routines/swap-options?familyId=f-1&userId=u-2",
    );
    expect(options[0].taskId).toBe("t-2");

    jest.mocked(api.get).mockResolvedValue({ items: [], task: { id: "t-1" } });
    await routineApi.getTaskTurns({
      from: "2026-12-23",
      taskId: "t-1",
      to: "2026-12-23",
    });
    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/routines/tasks/t-1/turns?from=2026-12-23&to=2026-12-23",
    );
  });

  it("SHOULD change the owner of one date AND read null as back to the computed owner", async () => {
    jest.mocked(api.put).mockResolvedValue({
      override: { dueDate: "2026-12-25", taskId: "t-1", userId: "u-2" },
    });

    const result = await routineApi.setOccurrenceOwner({
      dueDate: "2026-12-25",
      reason: "ok",
      taskId: "t-1",
      userId: "u-2",
    });

    expect(api.put).toHaveBeenLastCalledWith(
      "/v1/routines/tasks/t-1/occurrences/2026-12-25/owner",
      { reason: "ok", userId: "u-2" },
    );
    expect(result?.userId).toBe("u-2");

    jest.mocked(api.put).mockResolvedValue({ override: null });
    expect(
      await routineApi.setOccurrenceOwner({
        dueDate: "2026-12-25",
        taskId: "t-1",
        userId: "u-1",
      }),
    ).toBeNull();
  });

  it("SHOULD map a stale request (409) to RoutineStale", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValue(
        new ApiBusinessError("x", 409, {}, { code: "SWAP_REQUEST_NOT_OPEN" }),
      );

    await expect(routineApi.acceptSwapRequest("q-1")).rejects.toBeInstanceOf(
      RoutineStale,
    );

    jest
      .mocked(api.post)
      .mockRejectedValue(
        new ApiBusinessError("x", 409, {}, { code: "SWAP_REQUEST_STALE" }),
      );
    await expect(routineApi.acceptSwapRequest("q-1")).rejects.toBeInstanceOf(
      RoutineStale,
    );
  });

  it("SHOULD carry the reason of SWAP_NOT_ALLOWED", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValue(
        new ApiBusinessError(
          "x",
          422,
          {},
          { code: "SWAP_NOT_ALLOWED", details: { reason: "MARKED" } },
        ),
      );

    await expect(
      routineApi.createSwapRequest({
        dueDate: "2026-12-25",
        kind: "PASS",
        targetUserId: null,
        taskId: "t-1",
      }),
    ).rejects.toMatchObject({
      reason: "MARKED",
      routineCode: "SWAP_NOT_ALLOWED",
    });
  });
});

describe("templates (spec 184)", () => {
  const template = {
    id: "t-1",
    name: "Mel",
    owner: { id: "u-1", type: "USER" },
  };

  it("SHOULD read the templates in the locale", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValue({ groups: [], items: [], presets: [] });

    await routineApi.getRoutineTemplates({ locale: "pt-BR" });

    expect(api.get).toHaveBeenCalledWith("/v1/routines/templates?locale=pt-BR");
  });

  it("SHOULD read one template", async () => {
    jest.mocked(api.get).mockResolvedValue({ canWrite: true, template });

    const detail = await routineApi.getRoutineTemplate("t-1");

    expect(api.get).toHaveBeenCalledWith("/v1/routines/templates/t-1");
    expect(detail.template.id).toBe("t-1");
  });

  it("SHOULD create a routine with its tasks", async () => {
    jest.mocked(api.post).mockResolvedValue({ item, taskCount: 7 });

    const result = await routineApi.createRoutineFromTemplate({
      name: "Dog",
      ownerId: "u-1",
      ownerType: OwnerType.USER,
      tasks: [],
      templateName: "Dog care",
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/routines",
      expect.objectContaining({ templateName: "Dog care" }),
    );
    expect(result.taskCount).toBe(7);
  });

  it("SHOULD add the tasks of a template", async () => {
    jest
      .mocked(api.post)
      .mockResolvedValue({ created: 4, items: [], skipped: ["A"] });

    const result = await routineApi.addTemplateTasks({
      routineId: "r-1",
      tasks: [],
    });

    expect(api.post).toHaveBeenCalledWith("/v1/routines/r-1/tasks/batch", {
      tasks: [],
    });
    expect(result).toEqual({
      created: 4,
      items: [],
      roomsCreated: [],
      skipped: ["A"],
    });
  });

  it("SHOULD save as a new template and as a replacement", async () => {
    jest.mocked(api.post).mockResolvedValue({ template });

    await routineApi.saveRoutineAsTemplate({
      input: {
        mode: "NEW",
        name: "Mel",
        ownerId: "u-1",
        ownerType: OwnerType.USER,
      },
      routineId: "r-1",
    });
    await routineApi.saveRoutineAsTemplate({
      input: { mode: "REPLACE", templateId: "t-1" },
      routineId: "r-1",
    });

    expect(api.post).toHaveBeenNthCalledWith(
      1,
      "/v1/routines/r-1/save-as-template",
      expect.objectContaining({ mode: "NEW" }),
    );
    expect(api.post).toHaveBeenNthCalledWith(
      2,
      "/v1/routines/r-1/save-as-template",
      {
        mode: "REPLACE",
        templateId: "t-1",
      },
    );
  });

  it("SHOULD rename and delete a template", async () => {
    jest.mocked(api.patch).mockResolvedValue({ template });

    await routineApi.updateRoutineTemplate({
      description: null,
      id: "t-1",
      name: "B",
    });
    await routineApi.deleteRoutineTemplate("t-1");

    expect(api.patch).toHaveBeenCalledWith("/v1/routines/templates/t-1", {
      description: null,
      name: "B",
    });
    expect(api.delete).toHaveBeenCalledWith("/v1/routines/templates/t-1");
  });

  it("SHOULD turn a template code into a RoutineRefused", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValue(refusal("ROUTINE_TEMPLATE_NAME_TAKEN", 409));

    await expect(
      routineApi.saveRoutineAsTemplate({
        input: { mode: "REPLACE", templateId: "t-1" },
        routineId: "r-1",
      }),
    ).rejects.toBeInstanceOf(RoutineRefused);
  });
});

describe("rooms and maintenance (spec 185)", () => {
  const room = {
    color: "#C2410C",
    icon: "home",
    id: "room-1",
    name: "Kitchen",
    owner: { id: "fam-1", type: "FAMILY" },
    position: 0,
    taskCount: 2,
  };

  it("SHOULD read the rooms of an owner with the owner type AND the locale", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [room], readOnly: false });

    const result = await routineApi.getRoutineRooms({
      locale: "pt-BR",
      ownerId: "fam-1",
      ownerType: OwnerType.FAMILY,
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/rooms?locale=pt-BR&ownerId=fam-1&ownerType=FAMILY",
    );
    expect(result.items[0].name).toBe("Kitchen");
  });

  it("SHOULD read the rooms with only the owner id", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [] });

    await routineApi.getRoutineRooms({ ownerId: "u-1" });

    expect(api.get).toHaveBeenCalledWith("/v1/routines/rooms?ownerId=u-1");
  });

  it("SHOULD create a room AND patch it without the id in the body", async () => {
    jest.mocked(api.post).mockResolvedValue({ item: room });
    jest.mocked(api.patch).mockResolvedValue({ item: room });
    const body = {
      color: "#C2410C",
      icon: "home",
      name: "Kitchen",
      ownerId: "fam-1",
      ownerType: OwnerType.FAMILY,
    };

    const created = await routineApi.createRoutineRoom(body);
    await routineApi.updateRoutineRoom({ id: "room-1", name: "Cozinha" });

    expect(api.post).toHaveBeenCalledWith("/v1/routines/rooms", body);
    expect(api.patch).toHaveBeenCalledWith("/v1/routines/rooms/room-1", {
      name: "Cozinha",
    });
    expect(created.id).toBe("room-1");
  });

  it("SHOULD reorder through PUT rooms/order AND delete a room", async () => {
    jest.mocked(api.put).mockResolvedValue({ items: [room] });

    const items = await routineApi.reorderRoutineRooms({
      ids: ["room-1"],
      ownerId: "fam-1",
      ownerType: OwnerType.FAMILY,
    });
    await routineApi.deleteRoutineRoom("room-1");

    expect(api.put).toHaveBeenCalledWith("/v1/routines/rooms/order", {
      ids: ["room-1"],
      ownerId: "fam-1",
      ownerType: "FAMILY",
    });
    expect(api.delete).toHaveBeenCalledWith("/v1/routines/rooms/room-1");
    expect(items[0].id).toBe("room-1");
  });

  it.each([
    "ROOM_NAME_TAKEN",
    "ROOM_LIMIT",
    "ROOM_NOT_IN_OWNER",
    "ROOM_ORDER_INVALID",
  ])("SHOULD map the room code %s to a RoutineRefused", async (code) => {
    jest
      .mocked(api.post)
      .mockRejectedValue(refusal(code, code === "ROOM_NAME_TAKEN" ? 409 : 422));

    await expect(
      routineApi.createRoutineRoom({
        color: "#C2410C",
        icon: "home",
        name: "x",
        ownerId: "u",
        ownerType: OwnerType.USER,
      }),
    ).rejects.toMatchObject({ routineCode: code });
  });

  it.each([
    "SCHEDULE_MODE_NOT_ALLOWED",
    "LAST_DONE_INVALID",
    "ROTATION_UNIT_NOT_ALLOWED",
    "DONE_ON_INVALID",
    "MARK_NOT_LATEST",
    "NOTE_NOT_ALLOWED",
    "NOTE_TOO_LONG",
  ])("SHOULD map the mode and mark code %s", async (code) => {
    jest.mocked(api.put).mockRejectedValue(refusal(code));

    await expect(
      routineApi.setMark({
        dueDate: "d",
        input: { status: "DONE" },
        taskId: "t",
      }),
    ).rejects.toMatchObject({ routineCode: code });
  });

  it("SHOULD read the maintenance list with the owner AND the NONE room", async () => {
    jest.mocked(api.get).mockResolvedValue({
      counts: { later: 0, overdue: 0, soon: 0 },
      sections: {},
      today: "2026-12-24",
    });

    await routineApi.getRoutineMaintenance({
      ownerId: "fam-1",
      roomId: "NONE",
    });
    await routineApi.getRoutineMaintenance({});

    expect(api.get).toHaveBeenNthCalledWith(
      1,
      "/v1/routines/maintenance?ownerId=fam-1&roomId=NONE",
    );
    expect(api.get).toHaveBeenNthCalledWith(2, "/v1/routines/maintenance");
  });

  it("SHOULD send the note AND the done day of a mark AND read the next open date of the answer", async () => {
    jest.mocked(api.put).mockResolvedValue({
      item: {
        dueDate: "2026-12-24",
        mark: {
          doneOn: "2026-12-20",
          id: "m",
          note: "Vinegar",
          status: "DONE",
        },
        routineId: "r-1",
        state: "DONE",
        task: { frequencyKind: "INTERVAL", name: "Oven" },
        taskId: "t-1",
      },
      nextDueDate: "2027-03-20",
    });

    const result = await routineApi.setMark({
      dueDate: "2026-12-24",
      input: { doneOn: "2026-12-20", note: "Vinegar", status: "DONE" },
      taskId: "t-1",
    });

    expect(api.put).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/marks/2026-12-24",
      { doneOn: "2026-12-20", note: "Vinegar", status: "DONE" },
    );
    expect(result.mark?.note).toBe("Vinegar");
    expect(result.nextDueDate).toBe("2027-03-20");
  });

  it("SHOULD read no next date for a calendar task", async () => {
    jest.mocked(api.put).mockResolvedValue({
      item: {
        dueDate: "d",
        routineId: "r",
        state: "DONE",
        task: {},
        taskId: "t",
      },
    });

    const result = await routineApi.setMark({
      dueDate: "d",
      input: { status: "DONE" },
      taskId: "t",
    });

    expect(result.nextDueDate).toBeNull();
  });

  it("SHOULD send roomId null to clear the room AND the four new task fields only when set", async () => {
    jest
      .mocked(api.patch)
      .mockResolvedValue({ item: { id: "t-1", routineId: "r-1" } });
    jest
      .mocked(api.post)
      .mockResolvedValue({ item: { id: "t-1", routineId: "r-1" } });

    await routineApi.updateRoutineTask({ id: "t-1", roomId: null });
    await routineApi.createRoutineTask({
      frequency: { interval: 3, kind: "INTERVAL", unit: "MONTH" },
      lastDoneBefore: "2026-08-12",
      maintenance: null,
      name: "Oven",
      roomId: "room-1",
      routineId: "r-1",
      scheduleMode: "FROM_LAST_DONE",
      time: { kind: "ANY" },
    });

    expect(api.patch).toHaveBeenCalledWith("/v1/routines/tasks/t-1", {
      roomId: null,
    });
    expect(api.post).toHaveBeenCalledWith("/v1/routines/r-1/tasks", {
      frequency: { interval: 3, kind: "INTERVAL", unit: "MONTH" },
      lastDoneBefore: "2026-08-12",
      maintenance: null,
      name: "Oven",
      roomId: "room-1",
      scheduleMode: "FROM_LAST_DONE",
      time: { kind: "ANY" },
    });
  });

  it("SHOULD drop the weekdays of a WEEK frequency that counts from the last time done", async () => {
    jest
      .mocked(api.post)
      .mockResolvedValue({ item: { id: "t-1", routineId: "r-1" } });

    await routineApi.createRoutineTask({
      frequency: { interval: 2, kind: "INTERVAL", unit: "WEEK", weekdays: [] },
      name: "Mop",
      routineId: "r-1",
      scheduleMode: "FROM_LAST_DONE",
      time: { kind: "ANY" },
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/routines/r-1/tasks",
      expect.objectContaining({
        frequency: { interval: 2, kind: "INTERVAL", unit: "WEEK" },
      }),
    );
  });

  it("SHOULD send the locale AND the tasks with their rooms in the batch, AND read roomsCreated", async () => {
    jest.mocked(api.post).mockResolvedValue({
      created: 1,
      items: [],
      roomsCreated: ["Cozinha"],
      skipped: [],
    });

    const result = await routineApi.addTemplateTasks({
      locale: "pt-BR",
      routineId: "r-1",
      tasks: [
        {
          frequency: { interval: 1, kind: "INTERVAL", unit: "MONTH" },
          name: "Forno",
          room: "Cozinha",
          time: { kind: "ANY" },
        },
      ],
    });

    expect(api.post).toHaveBeenCalledWith("/v1/routines/r-1/tasks/batch", {
      locale: "pt-BR",
      tasks: [
        {
          frequency: { interval: 1, kind: "INTERVAL", unit: "MONTH" },
          name: "Forno",
          room: "Cozinha",
          time: { kind: "ANY" },
        },
      ],
    });
    expect(result.roomsCreated).toEqual(["Cozinha"]);
  });

  it("SHOULD read roomsCreated when a routine is created with tasks", async () => {
    jest.mocked(api.post).mockResolvedValue({
      item,
      roomsCreated: ["Cozinha"],
      taskCount: 1,
    });

    const result = await routineApi.createRoutineFromTemplate({
      locale: "pt-BR",
      name: "Casa",
      ownerId: "u-1",
      ownerType: OwnerType.USER,
      tasks: [],
    });

    expect(result.roomsCreated).toEqual(["Cozinha"]);
  });

  it("SHOULD read roomsCleared of an owner move AND 0 for any other update", async () => {
    jest
      .mocked(api.patch)
      .mockResolvedValueOnce({ item, roomsCleared: 3 })
      .mockResolvedValueOnce({ item });

    const moved = await routineApi.updateRoutine({
      id: "r-1",
      locale: "pt-BR",
      ownerId: "fam-1",
      ownerType: OwnerType.FAMILY,
    });
    const renamed = await routineApi.updateRoutine({ id: "r-1", name: "x" });

    expect(api.patch).toHaveBeenNthCalledWith(1, "/v1/routines/r-1", {
      locale: "pt-BR",
      ownerId: "fam-1",
      ownerType: "FAMILY",
    });
    expect(moved.roomsCleared).toBe(3);
    expect(renamed.roomsCleared).toBe(0);
  });
});

describe("stock consumption (spec 186)", () => {
  const taskRow = { id: "t-1", routineId: "r-1" };

  it("SHOULD send the links as 3-place strings, `[]` to clear them AND nothing when unchanged", async () => {
    jest.mocked(api.post).mockResolvedValue({ item: taskRow });
    jest.mocked(api.patch).mockResolvedValue({ item: taskRow });

    await routineApi.createRoutineTask({
      frequency: { kind: "ONCE" },
      name: "x",
      routineId: "r-1",
      startDate: "2026-12-28",
      stockItems: [
        { itemId: "i-1", quantity: 0.2 },
        { itemId: "i-2", quantity: 3 },
      ],
      stockMode: "ASK",
      time: { kind: "ANY" },
    });
    await routineApi.updateRoutineTask({ id: "t-1", stockItems: [] });
    await routineApi.updateRoutineTask({ id: "t-1", name: "y" });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/routines/r-1/tasks",
      expect.objectContaining({
        stockItems: [
          { itemId: "i-1", quantity: "0.200" },
          { itemId: "i-2", quantity: "3.000" },
        ],
        stockMode: "ASK",
      }),
    );
    expect(api.patch).toHaveBeenNthCalledWith(1, "/v1/routines/tasks/t-1", {
      stockItems: [],
    });
    expect(api.patch).toHaveBeenNthCalledWith(2, "/v1/routines/tasks/t-1", {
      name: "y",
    });
  });

  it("SHOULD send `consumption` only on a mark that has it, with quantities as strings AND a skip without one", async () => {
    jest.mocked(api.put).mockResolvedValue({ item: { dueDate: "d" } });

    await routineApi.setMark({
      dueDate: "2026-12-21",
      input: {
        consumption: [
          { itemId: "i-1", quantity: 0.15 },
          { itemId: "i-2", quantity: 2, skip: true },
          { itemId: "i-3" },
        ],
        status: "DONE",
      },
      taskId: "t-1",
    });
    await routineApi.setMark({
      dueDate: "2026-12-21",
      input: { status: "DONE" },
      taskId: "t-1",
    });

    expect(api.put).toHaveBeenNthCalledWith(
      1,
      "/v1/routines/tasks/t-1/marks/2026-12-21",
      {
        consumption: [
          { itemId: "i-1", quantity: "0.150" },
          { itemId: "i-2", skip: true },
          { itemId: "i-3" },
        ],
        status: "DONE",
      },
    );
    expect(api.put).toHaveBeenNthCalledWith(
      2,
      "/v1/routines/tasks/t-1/marks/2026-12-21",
      { status: "DONE" },
    );
  });

  it("SHOULD read `consumption` (always an array) AND `restored` (only on a revert)", async () => {
    jest
      .mocked(api.put)
      .mockResolvedValueOnce({
        consumption: [
          {
            consumed: "0.200",
            description: "Dog food",
            fromExpiredLot: false,
            itemId: "i-1",
            outOfStock: false,
            remaining: "1.000",
            requested: "0.200",
            unit: "kilogram",
          },
        ],
        item: { dueDate: "d" },
      })
      .mockResolvedValueOnce({
        consumption: [],
        item: { dueDate: "d" },
        restored: [
          {
            description: "Dog food",
            itemId: "i-1",
            quantity: "0.200",
            unit: "kilogram",
          },
        ],
      })
      .mockResolvedValueOnce({ item: { dueDate: "d" } });
    const params = {
      dueDate: "d",
      input: { status: "DONE" as const },
      taskId: "t",
    };

    const done = await routineApi.setMark(params);
    const reverted = await routineApi.setMark(params);
    const older = await routineApi.setMark(params);

    expect(done.consumption[0]).toMatchObject({ consumed: 0.2, remaining: 1 });
    expect(done).not.toHaveProperty("restored");
    expect(reverted.consumption).toEqual([]);
    expect(reverted.restored).toEqual([
      {
        description: "Dog food",
        itemId: "i-1",
        quantity: 0.2,
        unit: "kilogram",
      },
    ]);
    expect(older.consumption).toEqual([]);
  });

  it("SHOULD read `stockLinksCleared` of an owner move AND [] otherwise", async () => {
    jest
      .mocked(api.patch)
      .mockResolvedValueOnce({
        item,
        roomsCleared: 0,
        stockLinksCleared: [
          { itemName: "Dog food", taskId: "t-1", taskName: "Feed Mel" },
        ],
      })
      .mockResolvedValueOnce({ item });

    const moved = await routineApi.updateRoutine({
      id: "r-1",
      ownerId: "fam-1",
      ownerType: OwnerType.FAMILY,
    });
    const renamed = await routineApi.updateRoutine({ id: "r-1", name: "x" });

    expect(moved.stockLinksCleared).toEqual([
      { itemName: "Dog food", taskId: "t-1", taskName: "Feed Mel" },
    ]);
    expect(renamed.stockLinksCleared).toEqual([]);
  });

  it.each([
    "CONSUMPTION_ITEM_NOT_LINKED",
    "STOCK_ITEM_NOT_FOUND",
    "STOCK_ITEM_NOT_IN_OWNER",
    "STOCK_LINK_DUPLICATE",
    "STOCK_LINK_LIMIT",
    "STOCK_QUANTITY_INVALID",
  ])("SHOULD map the 422 code %s to a RoutineRefused", async (code) => {
    jest.mocked(api.put).mockRejectedValue(refusal(code));

    await expect(
      routineApi.setMark({
        dueDate: "d",
        input: { status: "DONE" },
        taskId: "t",
      }),
    ).rejects.toMatchObject({ routineCode: code });
  });
});

describe("linked expenses (spec 187)", () => {
  it("SHOULD read the month page with the month AND the cursor in the query", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValue({ items: [], lookups: {}, nextCursor: null });

    const page = await routineApi.getExpenses({
      cursor: "2026-12-10|r-2",
      month: "2026-12",
      routineId: "r-1",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/r-1/expenses?cursor=2026-12-10%7Cr-2&month=2026-12",
    );
    expect(page.items).toEqual([]);
  });

  it("SHOULD read the current month WHEN none is given", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [] });

    await routineApi.getExpenses({ routineId: "r-1" });

    expect(api.get).toHaveBeenCalledWith("/v1/routines/r-1/expenses");
  });

  it("SHOULD read the candidates with the search AND the period", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [], suggestions: [] });

    await routineApi.getExpenseCandidates({
      from: "2026-09-29",
      q: "vet clinic",
      routineId: "r-1",
      to: "2026-12-28",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/r-1/expense-candidates?from=2026-09-29&q=vet%20clinic&to=2026-12-28",
    );
  });

  it("SHOULD post the groups with the task AND answer the counts", async () => {
    jest.mocked(api.post).mockResolvedValue({ linked: 3, moved: 1 });

    const result = await routineApi.linkExpenses({
      items: [{ groupId: "g-1", groupType: "SINGLE" }],
      routineId: "r-1",
      taskId: "t-1",
    });

    expect(api.post).toHaveBeenCalledWith("/v1/routines/r-1/expense-links", {
      items: [{ groupId: "g-1", groupType: "SINGLE" }],
      taskId: "t-1",
    });
    expect(result).toEqual({ linked: 3, moved: 1 });
  });

  it("SHOULD leave the task out of the body WHEN none is chosen", async () => {
    jest.mocked(api.post).mockResolvedValue({});

    const result = await routineApi.linkExpenses({
      items: [{ groupId: "g-1", groupType: "SPLIT" }],
      routineId: "r-1",
    });

    expect(api.post).toHaveBeenCalledWith("/v1/routines/r-1/expense-links", {
      items: [{ groupId: "g-1", groupType: "SPLIT" }],
    });
    expect(result).toEqual({ linked: 0, moved: 0 });
  });

  it("SHOULD patch the task with the scope as a query AND send null to clear it", async () => {
    jest.mocked(api.patch).mockResolvedValue({ updated: 2 });

    await expect(
      routineApi.changeExpenseTask({
        routineId: "r-1",
        rowId: "row-1",
        scope: "THIS_AND_NEXT",
        taskId: null,
      }),
    ).resolves.toBe(2);
    expect(api.patch).toHaveBeenCalledWith(
      "/v1/routines/r-1/expense-links/row-1?scope=THIS_AND_NEXT",
      { taskId: null },
    );
  });

  it("SHOULD delete the link with the scope as a query", async () => {
    jest.mocked(api.delete).mockResolvedValue(undefined);

    await routineApi.unlinkExpense({
      routineId: "r-1",
      rowId: "row-1",
      scope: "ALL",
    });
    await routineApi.unlinkExpense({ routineId: "r-1", rowId: "row-2" });

    expect(api.delete).toHaveBeenNthCalledWith(
      1,
      "/v1/routines/r-1/expense-links/row-1?scope=ALL",
    );
    expect(api.delete).toHaveBeenNthCalledWith(
      2,
      "/v1/routines/r-1/expense-links/row-2",
    );
  });

  it("SHOULD keep the refused groups of ROUTINE_LINK_NOT_ALLOWED", async () => {
    const items = [
      { groupId: "g-1", reason: "TRANSFER" },
      { groupId: "g-2", reason: "SYSTEM_ROW" },
    ];
    jest
      .mocked(api.post)
      .mockRejectedValue(
        new ApiBusinessError(
          "refused",
          422,
          {},
          { code: "ROUTINE_LINK_NOT_ALLOWED", items },
        ),
      );

    await expect(
      routineApi.linkExpenses({
        items: [{ groupId: "g-1", groupType: "SINGLE" }],
        routineId: "r-1",
      }),
    ).rejects.toMatchObject({ items, routineCode: "ROUTINE_LINK_NOT_ALLOWED" });
  });

  it.each(["ROUTINE_ARCHIVED", "TASK_NOT_IN_ROUTINE"])(
    "SHOULD map the 422 code %s to a RoutineRefused without items",
    async (code) => {
      jest.mocked(api.delete).mockRejectedValue(refusal(code));

      await expect(
        routineApi.unlinkExpense({ routineId: "r-1", rowId: "row-1" }),
      ).rejects.toMatchObject({ items: undefined, routineCode: code });
    },
  );
});

describe("expense plan (spec 188)", () => {
  const plan = {
    accountId: "acc-1",
    categoryId: "cat-1",
    description: "Pest control",
    value: 35000,
  };

  it("SHOULD send the plan with the task and read it back", async () => {
    jest.mocked(api.post).mockResolvedValue({
      item: {
        expensePlan: {
          accountId: "acc-1",
          categoryId: "cat-1",
          creditCardId: null,
          currency: "BRL",
          description: "Pest control",
          nextDate: "2027-09-12",
          notes: null,
          recurrenceId: "rec-1",
          status: "ACTIVE",
          tagIds: [],
          value: 35000,
        },
        id: "t-1",
        routineId: "r-1",
      },
    });

    const task = await routineApi.createRoutineTask({
      expensePlan: plan,
      frequency: { interval: 6, kind: "INTERVAL", unit: "MONTH" },
      name: "Pest control",
      routineId: "r-1",
      time: { kind: "ANY" },
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/routines/r-1/tasks",
      expect.objectContaining({ expensePlan: plan }),
    );
    expect(task.expensePlan).toMatchObject({ status: "ACTIVE", value: 35000 });
  });

  it("SHOULD send a null plan to remove it", async () => {
    jest.mocked(api.patch).mockResolvedValue({ item: { id: "t-1" } });

    const task = await routineApi.updateRoutineTask({
      expensePlan: null,
      id: "t-1",
    });

    expect(api.patch).toHaveBeenCalledWith("/v1/routines/tasks/t-1", {
      expensePlan: null,
    });
    expect(task.expensePlan).toBeNull();
  });

  it("SHOULD return the expense a DONE mark created", async () => {
    jest.mocked(api.put).mockResolvedValue({
      consumption: [],
      expense: {
        currency: "BRL",
        date: "2027-03-12",
        rowId: "row-1",
        value: 35000,
      },
      item: { dueDate: "2027-03-12", routineId: "r", task: {}, taskId: "t" },
    });

    const result = await routineApi.setMark({
      dueDate: "2027-03-12",
      input: { status: "DONE" },
      taskId: "t",
    });

    expect(result.expense).toEqual({
      currency: "BRL",
      date: "2027-03-12",
      rowId: "row-1",
      value: 35000,
    });
  });

  it("SHOULD leave the expense out when the mark created none", async () => {
    jest.mocked(api.put).mockResolvedValue({
      item: { dueDate: "2027-03-12", routineId: "r", task: {}, taskId: "t" },
    });

    const result = await routineApi.setMark({
      dueDate: "2027-03-12",
      input: { status: "DONE" },
      taskId: "t",
    });

    expect(result).not.toHaveProperty("expense");
  });

  it("SHOULD map EXPENSE_PLAN_NOT_ALLOWED with the reason at the top of the body", async () => {
    jest.mocked(api.patch).mockRejectedValue(
      new ApiBusinessError(
        "refused",
        422,
        {},
        {
          code: "EXPENSE_PLAN_NOT_ALLOWED",
          reason: "WEEKDAYS",
        },
      ),
    );

    await expect(
      routineApi.updateRoutineTask({ expensePlan: plan, id: "t-1" }),
    ).rejects.toMatchObject({
      reason: "WEEKDAYS",
      routineCode: "EXPENSE_PLAN_NOT_ALLOWED",
    });
  });

  it.each([
    "EXPENSE_SOURCE_NOT_ALLOWED",
    "EXPENSE_CATEGORY_NOT_ALLOWED",
    "EXPENSE_PLAN_REMOVE_FIRST",
  ])("SHOULD map the 422 code %s to a RoutineRefused", async (code) => {
    jest.mocked(api.patch).mockRejectedValue(refusal(code));

    await expect(
      routineApi.updateRoutineTask({ expensePlan: plan, id: "t-1" }),
    ).rejects.toMatchObject({ routineCode: code });
  });

  it("SHOULD map a 409 EXPENSE_ROW_PAID of the undo to RoutineExpenseRowPaid", async () => {
    jest.mocked(api.delete).mockRejectedValue(
      new ApiBusinessError(
        "conflict",
        409,
        {},
        {
          code: "EXPENSE_ROW_PAID",
          rowId: "row-1",
        },
      ),
    );

    const error = await routineApi
      .deleteMark({ dueDate: "2027-03-12", taskId: "t-1" })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(RoutineExpenseRowPaid);
    expect(error).toHaveProperty("rowId", "row-1");
  });
});

describe("points and rewards (spec 189)", () => {
  const redemption = {
    createdAt: "c",
    id: "q-1",
    points: 50,
    requestedBy: { id: "u-1", name: "Ana" },
    rewardName: "Movie",
    status: "REQUESTED",
  };

  it("SHOULD read the points of a family AND a month of the ledger with its cursor", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValueOnce({
        enabled: false,
        familyId: "f-1",
        readOnly: false,
      })
      .mockResolvedValueOnce({ items: [], nextCursor: "c-2" });

    const overview = await routineApi.getPoints("f-1");
    const page = await routineApi.getPointsLedger({
      cursor: "a b",
      familyId: "f-1",
      month: "2026-12",
    });

    expect(api.get).toHaveBeenNthCalledWith(
      1,
      "/v1/routines/points?familyId=f-1",
    );
    expect(api.get).toHaveBeenNthCalledWith(
      2,
      "/v1/routines/points/ledger?cursor=a%20b&familyId=f-1&month=2026-12",
    );
    expect(overview.enabled).toBe(false);
    expect(page.nextCursor).toBe("c-2");
  });

  it("SHOULD turn the switch AND set the goal, then clear it", async () => {
    jest
      .mocked(api.put)
      .mockResolvedValueOnce({ enabled: true, familyId: "f-1" })
      .mockResolvedValueOnce({
        goal: { earned: 0, points: 1500, reached: false, reward: "Dinner" },
      });
    jest.mocked(api.delete).mockResolvedValue(undefined);

    await routineApi.setPointsEnabled({ enabled: true, familyId: "f-1" });
    const goal = await routineApi.setPointsGoal({
      familyId: "f-1",
      points: 1500,
      reward: "Dinner",
    });
    await routineApi.clearPointsGoal("f-1");

    expect(api.put).toHaveBeenNthCalledWith(1, "/v1/routines/points/settings", {
      enabled: true,
      familyId: "f-1",
    });
    expect(api.put).toHaveBeenNthCalledWith(2, "/v1/routines/points/goal", {
      familyId: "f-1",
      points: 1500,
      reward: "Dinner",
    });
    expect(api.delete).toHaveBeenCalledWith(
      "/v1/routines/points/goal?familyId=f-1",
    );
    expect(goal.points).toBe(1500);
  });

  it("SHOULD create, edit AND archive a reward", async () => {
    jest
      .mocked(api.post)
      .mockResolvedValue({ item: { id: "w-1", name: "Movie", points: 30 } });
    jest
      .mocked(api.patch)
      .mockResolvedValue({ item: { id: "w-1", name: "Film", points: 30 } });
    jest.mocked(api.delete).mockResolvedValue(undefined);

    await routineApi.createReward({
      familyId: "f-1",
      name: "Movie",
      points: 30,
    });
    const edited = await routineApi.updateReward({
      description: null,
      id: "w-1",
      name: "Film",
    });
    await routineApi.archiveReward("w-1");

    expect(api.post).toHaveBeenCalledWith("/v1/routines/rewards", {
      familyId: "f-1",
      name: "Movie",
      points: 30,
    });
    expect(api.patch).toHaveBeenCalledWith("/v1/routines/rewards/w-1", {
      description: null,
      name: "Film",
    });
    expect(api.delete).toHaveBeenCalledWith("/v1/routines/rewards/w-1");
    expect(edited.name).toBe("Film");
  });

  it("SHOULD ask for a reward with a note AND read what stays available", async () => {
    jest
      .mocked(api.post)
      .mockResolvedValue({ available: 100, item: redemption });

    const result = await routineApi.requestRedemption({
      note: "Friday",
      rewardId: "w-1",
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/routines/rewards/w-1/redemptions",
      {
        note: "Friday",
      },
    );
    expect(result.available).toBe(100);
    expect(result.item.id).toBe("q-1");
  });

  it("SHOULD confirm, refuse with a reason AND cancel a request", async () => {
    jest.mocked(api.post).mockResolvedValue({ item: redemption });

    await routineApi.confirmRedemption("q-1");
    await routineApi.refuseRedemption({ id: "q-1", reason: "Not today" });
    await routineApi.refuseRedemption({ id: "q-1" });
    await routineApi.cancelRedemption("q-1");

    expect(api.post).toHaveBeenNthCalledWith(
      1,
      "/v1/routines/redemptions/q-1/confirm",
    );
    expect(api.post).toHaveBeenNthCalledWith(
      2,
      "/v1/routines/redemptions/q-1/refuse",
      {
        reason: "Not today",
      },
    );
    expect(api.post).toHaveBeenNthCalledWith(
      3,
      "/v1/routines/redemptions/q-1/refuse",
      {},
    );
    expect(api.post).toHaveBeenNthCalledWith(
      4,
      "/v1/routines/redemptions/q-1/cancel",
    );
  });

  it("SHOULD keep the available amount of NOT_ENOUGH_POINTS AND map the own-request 403", async () => {
    jest.mocked(api.post).mockRejectedValueOnce(
      new ApiBusinessError(
        "refused",
        422,
        {},
        {
          code: "NOT_ENOUGH_POINTS",
          details: { available: 220, reason: "x" },
        },
      ),
    );

    await expect(
      routineApi.requestRedemption({ rewardId: "w-1" }),
    ).rejects.toMatchObject({
      details: { available: 220 },
      routineCode: "NOT_ENOUGH_POINTS",
    });

    jest
      .mocked(api.post)
      .mockRejectedValueOnce(
        new ApiBusinessError(
          "no",
          403,
          {},
          { code: "NOT_ALLOWED_OWN_REQUEST" },
        ),
      );

    await expect(routineApi.confirmRedemption("q-1")).rejects.toMatchObject({
      routineCode: "NOT_ALLOWED_OWN_REQUEST",
    });
  });
});

describe("occurrence comments (spec 190)", () => {
  const comment = {
    author: { id: "u-1", name: "Ana" },
    body: "hi",
    canEdit: true,
    createdAt: "2026-12-24T10:00:00Z",
    id: "c-1",
  };

  it("SHOULD read the thread of an occurrence", async () => {
    jest.mocked(api.get).mockResolvedValue({
      items: [comment],
      occurrence: { dueDate: "2026-12-24", state: "DONE", taskId: "t-1" },
    });

    const thread = await routineApi.getOccurrenceComments({
      dueDate: "2026-12-24",
      taskId: "t-1",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/occurrences/2026-12-24/comments",
    );
    expect(thread.items[0].id).toBe("c-1");
    expect(thread.occurrence.state).toBe("DONE");
  });

  it("SHOULD post, patch, delete AND mark read on the contract paths", async () => {
    jest.mocked(api.post).mockResolvedValue({ item: comment });
    jest.mocked(api.patch).mockResolvedValue({ item: comment });

    await routineApi.createOccurrenceComment({
      body: "hi",
      dueDate: "2026-12-24",
      taskId: "t-1",
    });
    expect(api.post).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/occurrences/2026-12-24/comments",
      { body: "hi" },
    );

    await routineApi.updateOccurrenceComment({ body: "yo", id: "c-1" });
    expect(api.patch).toHaveBeenCalledWith("/v1/routines/comments/c-1", {
      body: "yo",
    });

    await routineApi.deleteOccurrenceComment("c-1");
    expect(api.delete).toHaveBeenCalledWith("/v1/routines/comments/c-1");

    await routineApi.markOccurrenceCommentsRead({
      dueDate: "2026-12-24",
      lastReadAt: "2026-12-24T10:00:00Z",
      taskId: "t-1",
    });
    expect(api.put).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/occurrences/2026-12-24/comments/read",
      { lastReadAt: "2026-12-24T10:00:00Z" },
    );
  });

  it("SHOULD return the comment written with a mark", async () => {
    jest.mocked(api.put).mockResolvedValue({
      comment,
      item: {
        dueDate: "2026-12-24",
        routineId: "r-1",
        state: "SKIPPED",
        taskId: "t-1",
      },
    });

    const result = await routineApi.setMark({
      dueDate: "2026-12-24",
      input: { comment: { body: "hi" }, status: "SKIPPED" },
      taskId: "t-1",
    });

    expect(api.put).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/marks/2026-12-24",
      { comment: { body: "hi" }, status: "SKIPPED" },
    );
    expect(result.comment?.id).toBe("c-1");
  });

  it("SHOULD map the comment refusals to RoutineRefused with the reason", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValueOnce(
        new ApiBusinessError(
          "no",
          422,
          {},
          { code: "COMMENT_INVALID", details: { reason: "TOO_LONG" } },
        ),
      );

    await expect(
      routineApi.createOccurrenceComment({
        body: "x",
        dueDate: "2026-12-24",
        taskId: "t-1",
      }),
    ).rejects.toMatchObject({
      reason: "TOO_LONG",
      routineCode: "COMMENT_INVALID",
    });

    jest
      .mocked(api.patch)
      .mockRejectedValueOnce(
        new ApiBusinessError("no", 403, {}, { code: "NOT_COMMENT_AUTHOR" }),
      );

    await expect(
      routineApi.updateOccurrenceComment({ body: "x", id: "c-1" }),
    ).rejects.toMatchObject({ routineCode: "NOT_COMMENT_AUTHOR" });
  });
});

describe("goal entries (spec 191)", () => {
  const day = {
    canLog: true,
    dueDate: "2026-12-24",
    entryCount: 1,
    goal: 3,
    state: "IN_PROGRESS",
    taskId: "t-1",
    total: 1,
    unit: "GLASSES",
  };

  it("SHOULD post the entry with the amount AND the client id, and read the answer", async () => {
    jest.mocked(api.post).mockResolvedValue({
      day,
      entry: { amount: 1, id: "e-1", loggedAt: "2026-12-24T10:00:00.000Z" },
    });

    const result = await routineApi.addGoalEntry({
      amount: 1,
      clientId: "c-1",
      dueDate: "2026-12-24",
      taskId: "t-1",
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/goal-days/2026-12-24/entries",
      { amount: 1, clientId: "c-1" },
    );
    expect(result.entry.id).toBe("e-1");
    expect(result.day.total).toBe(1);
    expect(result.mark).toBeUndefined();
  });

  it("SHOULD read the mark AND the consumption of the entry that reached the goal", async () => {
    jest.mocked(api.post).mockResolvedValue({
      consumption: [],
      day: { ...day, state: "DONE", total: 3 },
      entry: { amount: 1, id: "e-1", loggedAt: "x" },
      mark: {
        consumption: [],
        item: {
          dueDate: "2026-12-24",
          mark: { id: "m-1", status: "DONE" },
          routineId: "r-1",
          state: "DONE",
          task: { name: "Water" },
        },
      },
    });

    const result = await routineApi.addGoalEntry({
      amount: 1,
      clientId: "c-1",
      dueDate: "2026-12-24",
      taskId: "t-1",
    });

    expect(result.mark?.state).toBe("DONE");
    expect(result.consumption).toEqual([]);
  });

  it("SHOULD delete the last entry AND one entry, reading undoneMark", async () => {
    jest
      .mocked(api.delete)
      .mockResolvedValueOnce({ day, removedEntryId: "e-1", undoneMark: true })
      .mockResolvedValueOnce({ day });

    const last = await routineApi.deleteLastGoalEntry({
      dueDate: "2026-12-24",
      taskId: "t-1",
    });
    const one = await routineApi.deleteGoalEntry("e-2");

    expect(api.delete).toHaveBeenNthCalledWith(
      1,
      "/v1/routines/tasks/t-1/goal-days/2026-12-24/entries/last",
    );
    expect(api.delete).toHaveBeenNthCalledWith(
      2,
      "/v1/routines/goal-entries/e-2",
    );
    expect(last).toMatchObject({ removedEntryId: "e-1", undoneMark: true });
    expect(one.undoneMark).toBe(false);
  });

  it("SHOULD read the goal day", async () => {
    jest.mocked(api.get).mockResolvedValue({
      allowedDates: ["2026-12-24"],
      day,
      entries: [],
    });

    const view = await routineApi.getGoalDay({
      dueDate: "2026-12-24",
      taskId: "t-1",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/routines/tasks/t-1/goal-days/2026-12-24",
    );
    expect(view.allowedDates).toEqual(["2026-12-24"]);
  });

  it("SHOULD map the goal codes to a RoutineRefused with reason AND taskCount", async () => {
    jest.mocked(api.patch).mockRejectedValueOnce(
      new ApiBusinessError(
        "no",
        422,
        {},
        {
          code: "GOAL_PERSONAL_ONLY",
          details: { reason: "MOVE", taskCount: 2 },
        },
      ),
    );

    await expect(
      routineApi.updateRoutine({ id: "r-1", ownerId: "f-1" } as never),
    ).rejects.toMatchObject({
      details: { taskCount: 2 },
      reason: "MOVE",
      routineCode: "GOAL_PERSONAL_ONLY",
    });

    jest
      .mocked(api.delete)
      .mockRejectedValueOnce(
        new ApiBusinessError("no", 404, {}, { code: "GOAL_ENTRY_NOT_FOUND" }),
      );

    await expect(routineApi.deleteGoalEntry("e-1")).rejects.toMatchObject({
      routineCode: "GOAL_ENTRY_NOT_FOUND",
    });
  });
});
