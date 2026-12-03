import { ApiBusinessError, GenericError } from "@domain/entities/errors";

import { lockConflictOf, lostLockFromEvent, lostLockOf } from "./ClosingLock";

function event(payload: unknown, purchaseId = "p1", name = "purchase.closing") {
  return { data: JSON.stringify({ payload, purchaseId }), event: name };
}

const input = { deviceId: "device-a", purchaseId: "p1", userId: "u1" };

describe("lockConflictOf", () => {
  it("SHOULD read who holds the lock from the 409 wrapped by the datasource", () => {
    const wrapped = new GenericError();

    wrapped.addContext({
      error: new ApiBusinessError(
        "busy",
        409,
        {},
        {
          by: { id: "u2", name: "Ana" },
          code: "PURCHASE_CLOSING",
        },
      ),
    });

    expect(lockConflictOf(wrapped)).toEqual({ id: "u2", name: "Ana" });
    expect(lostLockOf({ id: "u2", name: "Ana" }, "u1")).toEqual({
      kind: "OTHER_USER",
      name: "Ana",
    });
    expect(lostLockOf({ id: "u1", name: "Eu" }, "u1")).toEqual({
      kind: "SAME_USER_OTHER_DEVICE",
    });
  });

  it("SHOULD ignore other errors", () => {
    expect(lockConflictOf(new Error("x"))).toBeUndefined();
    expect(
      lockConflictOf(new ApiBusinessError("x", 409, {}, { code: "OTHER" })),
    ).toBeUndefined();
  });
});

describe("lostLockFromEvent", () => {
  it("SHOULD report another user taking the lock", () => {
    expect(
      lostLockFromEvent(
        event({ by: { id: "u2", name: "Ana" }, deviceId: "d" }),
        input,
      ),
    ).toEqual({ kind: "OTHER_USER", name: "Ana" });
  });

  it("SHOULD report the same user on another device AND ignore this device", () => {
    expect(
      lostLockFromEvent(
        event({ by: { id: "u1" }, deviceId: "device-b" }),
        input,
      ),
    ).toEqual({ kind: "SAME_USER_OTHER_DEVICE" });
    expect(
      lostLockFromEvent(
        event({ by: { id: "u1" }, deviceId: "device-a" }),
        input,
      ),
    ).toBeUndefined();
  });

  it("SHOULD ignore other purchases, other events AND broken data", () => {
    expect(
      lostLockFromEvent(event({ by: { id: "u2" } }, "other"), input),
    ).toBeUndefined();
    expect(
      lostLockFromEvent(
        event({ by: { id: "u2" } }, "p1", "row.upserted"),
        input,
      ),
    ).toBeUndefined();
    expect(
      lostLockFromEvent(
        { data: "{not json", event: "purchase.closing" },
        input,
      ),
    ).toBeUndefined();
    expect(lostLockFromEvent(event({}), input)).toBeUndefined();
  });
});
