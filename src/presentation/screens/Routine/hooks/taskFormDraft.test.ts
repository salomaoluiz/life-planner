import {
  clearTaskFormDraft,
  setTaskFormDraft,
  takeTaskFormDraft,
} from "./taskFormDraft";

beforeEach(() => clearTaskFormDraft());

const draft = {
  routineId: "r-1",
  taskId: null,
  values: { name: "Clean the oven" },
};

it("SHOULD hand the draft of the same form back once", () => {
  setTaskFormDraft(draft);

  expect(takeTaskFormDraft({ routineId: "r-1", taskId: null })).toEqual(draft);
  expect(takeTaskFormDraft({ routineId: "r-1", taskId: null })).toBeNull();
});

it("SHOULD ignore AND drop the draft of another form", () => {
  setTaskFormDraft(draft);

  expect(takeTaskFormDraft({ routineId: "r-1", taskId: "t-9" })).toBeNull();
  expect(takeTaskFormDraft({ routineId: "r-1", taskId: null })).toBeNull();
});

it("SHOULD return null without a draft AND after it is cleared", () => {
  expect(takeTaskFormDraft({ routineId: "r-1", taskId: null })).toBeNull();

  setTaskFormDraft(draft);
  clearTaskFormDraft();

  expect(takeTaskFormDraft({ routineId: "r-1", taskId: null })).toBeNull();
});
