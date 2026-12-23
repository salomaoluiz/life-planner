import { act, renderHook } from "@testing-library/react-native";

import useForm from "./useForm";

it("SHOULD start valid only WITH a name", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  expect(result.current.isValid).toBe(false);

  act(() => result.current.onNameChange("Dishes"));

  expect(result.current.isValid).toBe(true);
});

it("SHOULD update every field", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  act(() => {
    result.current.onAssigneesChange(["u-1"]);
    result.current.onEndChange("2027-01-01");
    result.current.onEveryIntervalChange(4);
    result.current.onEveryUnitChange("YEAR");
    result.current.onFrequencyChange("every");
    result.current.onNotesChange("note");
    result.current.onPeriodChange("EVENING");
    result.current.onStartChange("2026-12-22");
    result.current.onTimeChoiceChange("exact");
    result.current.onTimeTextChange("2000");
    result.current.onTimesChange(3);
    result.current.onWeekdaysChange([2]);
    result.current.onWeeksChange(2);
    result.current.setTriedSave(true);
  });

  expect(result.current.state).toMatchObject({
    assigneeIds: ["u-1"],
    endDate: "2027-01-01",
    everyInterval: 4,
    everyUnit: "YEAR",
    frequency: "every",
    notes: "note",
    period: "EVENING",
    startDate: "2026-12-22",
    timeChoice: "exact",
    times: 3,
    timeText: "20:00",
    weekdays: [2],
    weeks: 2,
  });
  expect(result.current.triedSave).toBe(true);
});

it("SHOULD load a stored task", () => {
  const { result } = renderHook(() => useForm("2026-12-21"));

  act(() => result.current.load({ ...result.current.state, name: "Loaded" }));

  expect(result.current.state.name).toBe("Loaded");
});
