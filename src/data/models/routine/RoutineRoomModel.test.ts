import RoutineRoomModel from "./RoutineRoomModel";

const room = {
  color: "#C2410C",
  icon: "silverware-fork-knife",
  id: "room-1",
  name: "Kitchen",
  owner: { id: "fam-1", type: "FAMILY" },
  position: 0,
  taskCount: 6,
};

describe("toRoom and toList", () => {
  it("SHOULD map a room with its owner and task count", () => {
    expect(RoutineRoomModel.toRoom(room)).toEqual(room);
  });

  it("SHOULD map the list AND its read-only flag", () => {
    expect(RoutineRoomModel.toList({ items: [room], readOnly: true })).toEqual({
      items: [room],
      readOnly: true,
    });
  });

  it("SHOULD read a payload with nothing in it as an empty writable list", () => {
    expect(RoutineRoomModel.toList({})).toEqual({
      items: [],
      readOnly: false,
    });
  });

  it("SHOULD fall back on the optional fields of a partial room", () => {
    expect(RoutineRoomModel.toRoom({ id: "r" })).toEqual({
      color: "",
      icon: "",
      id: "r",
      name: "",
      owner: { id: "", type: "undefined" },
      position: 0,
      taskCount: 0,
    });
  });
});

describe("toRefs", () => {
  it("SHOULD map the rooms in use of a read", () => {
    expect(
      RoutineRoomModel.toRefs([
        {
          color: "#C2410C",
          icon: "home",
          id: "a",
          name: "Kitchen",
          position: 1,
        },
      ]),
    ).toEqual([
      { color: "#C2410C", icon: "home", id: "a", name: "Kitchen", position: 1 },
    ]);
  });

  it("SHOULD read a missing or malformed list as no rooms (an older API)", () => {
    expect(RoutineRoomModel.toRefs(undefined)).toEqual([]);
    expect(RoutineRoomModel.toRefs("x")).toEqual([]);
  });
});
