import {
  getRoutinesSeen,
  resetRoutinesSeen,
  setRoutinesSeen,
} from "./homeRoutinesSeenStore";

it("SHOULD remember the section was seen AND reset", () => {
  resetRoutinesSeen();

  expect(getRoutinesSeen()).toBe(false);

  setRoutinesSeen(true);

  expect(getRoutinesSeen()).toBe(true);

  resetRoutinesSeen();

  expect(getRoutinesSeen()).toBe(false);
});
