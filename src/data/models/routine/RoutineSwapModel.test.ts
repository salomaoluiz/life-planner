import RoutineSwapModel from "./RoutineSwapModel";

const occurrence = {
  dueDate: "2026-12-25",
  routineId: "r-1",
  routineName: "House",
  taskId: "t-1",
  taskName: "Trash",
  time: { kind: "EXACT", time: "20:00" },
  weight: 3,
};
const request = {
  createdAt: "2026-12-23T10:00:00.000Z",
  expiresAt: "2026-12-25T23:00:00.000Z",
  familyId: "f-1",
  id: "q-1",
  kind: "SWAP",
  message: "Please",
  nobodyLeft: true,
  occurrence,
  requester: { id: "u-1", name: "Ana" },
  resolvedAt: null,
  resolvedBy: null,
  status: "OPEN",
  swapOccurrence: { ...occurrence, taskId: "t-2" },
  target: { id: "u-2", name: "Bia" },
};

describe("toRequest", () => {
  it("SHOULD map every field of a swap request", () => {
    expect(RoutineSwapModel.toRequest(request)).toEqual({
      ...request,
      occurrence: { ...occurrence },
      swapOccurrence: { ...occurrence, taskId: "t-2" },
    });
  });

  it("SHOULD keep a null requester, a null target and no swap occurrence", () => {
    const item = RoutineSwapModel.toRequest({
      ...request,
      kind: "PASS",
      message: null,
      nobodyLeft: false,
      requester: null,
      swapOccurrence: null,
      target: null,
    });

    expect(item.requester).toBeNull();
    expect(item.target).toBeNull();
    expect(item.swapOccurrence).toBeNull();
    expect(item.message).toBeNull();
    expect(item.kind).toBe("PASS");
  });

  it("SHOULD read an unknown status as expired and an unknown kind as a pass", () => {
    const item = RoutineSwapModel.toRequest({
      ...request,
      kind: "X",
      status: "Y",
    });

    expect(item.status).toBe("EXPIRED");
    expect(item.kind).toBe("PASS");
  });
});

describe("toRequests", () => {
  it("SHOULD map incoming and outgoing, empty when missing", () => {
    expect(
      RoutineSwapModel.toRequests({ incoming: [request], outgoing: [] })
        .incoming,
    ).toHaveLength(1);
    expect(RoutineSwapModel.toRequests({})).toEqual({
      incoming: [],
      outgoing: [],
    });
  });
});

describe("toOccurrences", () => {
  it("SHOULD map the swap options with the weight default", () => {
    expect(
      RoutineSwapModel.toOccurrences({
        items: [{ ...occurrence, weight: undefined }],
      })[0],
    ).toMatchObject({
      taskId: "t-1",
      time: { kind: "EXACT", time: "20:00" },
      weight: 2,
    });
  });
});

describe("toOverride", () => {
  it("SHOULD map an override and return null without a user", () => {
    expect(
      RoutineSwapModel.toOverride({
        changedAt: "x",
        changedById: "u-1",
        dueDate: "2026-12-25",
        previousUserId: null,
        reason: "ok",
        source: "DIRECT",
        taskId: "t-1",
        userId: "u-2",
      }),
    ).toMatchObject({ reason: "ok", source: "DIRECT", userId: "u-2" });
    expect(RoutineSwapModel.toOverride(null)).toBeNull();
    expect(RoutineSwapModel.toOverride({})).toBeNull();
  });
});

describe("toTurns", () => {
  it("SHOULD map the task and its rows", () => {
    const turns = RoutineSwapModel.toTurns({
      items: [
        {
          canRequest: true,
          dueDate: "2026-12-25",
          override: null,
          ownerUserId: "u-1",
          request: null,
        },
        {
          canRequest: false,
          dueDate: "2026-12-27",
          override: null,
          ownerUserId: null,
          request,
        },
      ],
      task: {
        familyId: "f-1",
        id: "t-1",
        name: "Trash",
        routineId: "r-1",
        routineName: "House",
        time: { kind: "ANY" },
        weight: 4,
      },
    });

    expect(turns.task).toMatchObject({ name: "Trash", weight: 4 });
    expect(turns.items[0]).toMatchObject({
      canRequest: true,
      ownerUserId: "u-1",
    });
    expect(turns.items[1].request?.id).toBe("q-1");
    expect(RoutineSwapModel.toTurns({}).items).toEqual([]);
  });
});
