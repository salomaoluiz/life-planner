import { isRoutineFormValid, routineFormErrors } from "./routineForm";

const form = {
  coverColor: "#4F5BD5",
  description: "",
  icon: "home",
  name: "House",
};

it("SHOULD accept a name of 1 to 60 characters", () => {
  expect(isRoutineFormValid(form)).toBe(true);
  expect(isRoutineFormValid({ ...form, name: "a".repeat(60) })).toBe(true);
});

it("SHOULD refuse an empty OR a too long name, after trimming", () => {
  expect(routineFormErrors({ ...form, name: "   " }).name).toBe(true);
  expect(routineFormErrors({ ...form, name: "a".repeat(61) }).name).toBe(true);
  expect(routineFormErrors({ ...form, name: ` ${"a".repeat(60)} ` }).name).toBe(
    false,
  );
});

it("SHOULD refuse a description over 500 characters", () => {
  expect(
    routineFormErrors({ ...form, description: "a".repeat(501) }).description,
  ).toBe(true);
  expect(isRoutineFormValid({ ...form, description: "a".repeat(500) })).toBe(
    true,
  );
});
