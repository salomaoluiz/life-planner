import { routineRoomKeys } from "./routineRoomKeys";

it("SHOULD keep every key under the routineRooms root", () => {
  expect(routineRoomKeys.all()).toEqual(["routineRooms"]);
  expect(routineRoomKeys.routineRooms("fam-1")).toEqual([
    "routineRooms",
    "list",
    "fam-1",
  ]);
  expect(routineRoomKeys.routineMaintenances()).toEqual([
    "routineRooms",
    "maintenance",
  ]);
});

it("SHOULD key the maintenance list by owner AND room, with every owner and every room as the default", () => {
  expect(routineRoomKeys.routineMaintenance()).toEqual([
    "routineRooms",
    "maintenance",
    "all",
    "all",
  ]);
  expect(routineRoomKeys.routineMaintenance("fam-1", "NONE")).toEqual([
    "routineRooms",
    "maintenance",
    "fam-1",
    "NONE",
  ]);
});

it("SHOULD nest the maintenance keys under the maintenance prefix AND the room lists under the root", () => {
  const prefix = routineRoomKeys.routineMaintenances();

  expect(routineRoomKeys.routineMaintenance("f", "r").slice(0, 2)).toEqual(
    prefix,
  );
  expect(routineRoomKeys.routineRooms("f")[0]).toBe(routineRoomKeys.all()[0]);
});
