import RoutineMaintenanceModel from "./RoutineMaintenanceModel";

const item = {
  frequency: { interval: 3, kind: "INTERVAL", unit: "MONTH" },
  lastDone: {
    daysAgo: 134,
    doneById: "u-1",
    doneByName: "Ana",
    doneOn: "2026-08-12",
    note: "Used vinegar",
  },
  lastDoneBefore: null,
  maintenance: { automatic: true, value: true },
  name: "Clean the oven",
  next: { daysOverdue: 42, dueDate: "2026-11-12", state: "OVERDUE" },
  ownerId: "fam-1",
  ownerType: "FAMILY",
  readOnly: false,
  roomId: "room-1",
  routineId: "r-1",
  scheduleMode: "FROM_LAST_DONE",
  taskId: "t-1",
};

describe("toMaintenance", () => {
  it("SHOULD map the sections, counts, rooms, routines and owners", () => {
    const result = RoutineMaintenanceModel.toMaintenance({
      counts: { later: 0, overdue: 1, soon: 0 },
      owners: [
        { id: "fam-1", name: "Family One", readOnly: false, type: "FAMILY" },
      ],
      rooms: [
        {
          color: "#C2410C",
          icon: "home",
          id: "room-1",
          name: "Kitchen",
          position: 0,
        },
      ],
      routines: [{ color: "#4F5BD5", icon: "home", id: "r-1", name: "House" }],
      sections: { later: [], overdue: [item], soon: [] },
      today: "2026-12-24",
    });

    expect(result.counts).toEqual({ later: 0, overdue: 1, soon: 0 });
    expect(result.owners[0]).toEqual({
      id: "fam-1",
      name: "Family One",
      readOnly: false,
      type: "FAMILY",
    });
    expect(result.rooms[0].name).toBe("Kitchen");
    expect(result.routines[0].name).toBe("House");
    expect(result.sections.overdue[0]).toEqual({
      ...item,
      next: { daysOverdue: 42, dueDate: "2026-11-12", state: "OVERDUE" },
      stockItems: [],
      stockMode: "AUTO",
    });
    expect(result.today).toBe("2026-12-24");
  });

  it("SHOULD read a payload with nothing in it as empty sections AND count them when the counts are missing", () => {
    const empty = RoutineMaintenanceModel.toMaintenance({});

    expect(empty.sections).toEqual({ later: [], overdue: [], soon: [] });
    expect(empty.counts).toEqual({ later: 0, overdue: 0, soon: 0 });
    expect(empty.rooms).toEqual([]);

    expect(
      RoutineMaintenanceModel.toMaintenance({
        sections: { overdue: [item, item] },
      }).counts.overdue,
    ).toBe(2);
  });
});

describe("toItem", () => {
  it("SHOULD keep the personal owner name empty AND read no last done as null", () => {
    const mapped = RoutineMaintenanceModel.toItem({
      ...item,
      lastDone: null,
      lastDoneBefore: "2026-08-12",
      next: null,
      roomId: null,
    });

    expect(mapped.lastDone).toBeNull();
    expect(mapped.next).toBeNull();
    expect(mapped.roomId).toBeNull();
    expect(mapped.lastDoneBefore).toBe("2026-08-12");
  });

  it("SHOULD map the days until the next date AND the pending state", () => {
    expect(
      RoutineMaintenanceModel.toItem({
        ...item,
        next: { daysUntil: 10, dueDate: "2027-01-03", state: "PENDING" },
      }).next,
    ).toEqual({ daysUntil: 10, dueDate: "2027-01-03", state: "PENDING" });
  });

  it("SHOULD fall back to the calendar mode AND an automatic non-maintenance choice", () => {
    const mapped = RoutineMaintenanceModel.toItem({ taskId: "t-9" });

    expect(mapped.scheduleMode).toBe("CALENDAR");
    expect(mapped.maintenance).toEqual({ automatic: true, value: false });
  });
});

describe("fallbacks", () => {
  it("SHOULD default every missing field of an item", () => {
    const mapped = RoutineMaintenanceModel.toItem({
      lastDone: { doneOn: "2026-08-12" },
      next: { dueDate: "2026-11-12", state: "OTHER" },
      routineId: "r-1",
      taskId: "t-1",
    });

    expect(mapped.name).toBe("");
    expect(mapped.ownerId).toBe("");
    expect(mapped.readOnly).toBe(false);
    expect(mapped.lastDone).toEqual({
      daysAgo: 0,
      doneById: null,
      doneByName: null,
      doneOn: "2026-08-12",
      note: null,
    });
    expect(mapped.next).toEqual({ dueDate: "2026-11-12", state: "PENDING" });
  });

  it("SHOULD read a last done or next without a date as null", () => {
    expect(RoutineMaintenanceModel.toLastDone(undefined)).toBeNull();
    expect(RoutineMaintenanceModel.toNext({ state: "OVERDUE" })).toBeNull();
  });

  it("SHOULD default the fields of an owner AND a routine", () => {
    expect(RoutineMaintenanceModel.toOwner({ type: "USER" })).toEqual({
      id: "",
      name: "",
      readOnly: false,
      type: "USER",
    });
    expect(RoutineMaintenanceModel.toRoutine({ id: "r-1" })).toEqual({
      color: "",
      icon: "",
      id: "r-1",
      name: "",
    });
  });
});
