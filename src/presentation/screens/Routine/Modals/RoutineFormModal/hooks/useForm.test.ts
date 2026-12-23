import { act, renderHook } from "@testing-library/react-native";

import useForm from "./useForm";

it("SHOULD start with the default appearance, untouched", () => {
  const { result } = renderHook(() => useForm());

  expect(result.current.state).toEqual({
    coverColor: "#4F5BD5",
    description: "",
    icon: "clock-outline",
    name: "",
  });
  expect(result.current.coverColor).toBeUndefined();
  expect(result.current.icon).toBeUndefined();
  expect(result.current.isValid).toBe(false);
});

it("SHOULD become valid WITH a name AND remember the picked appearance", () => {
  const { result } = renderHook(() => useForm());

  act(() => {
    result.current.onNameChange("House");
    result.current.onColorChange("#10B981");
    result.current.onIconChange("home");
    result.current.onDescriptionChange("Chores");
  });

  expect(result.current.isValid).toBe(true);
  expect(result.current.coverColor).toBe("#10B981");
  expect(result.current.icon).toBe("home");
  expect(result.current.state.description).toBe("Chores");
});

it("SHOULD load a stored routine AND track the save attempt", () => {
  const { result } = renderHook(() => useForm());

  act(() =>
    result.current.load({
      coverColor: "#0E6B4F",
      description: "",
      icon: "home",
      name: "House",
    }),
  );
  act(() => result.current.setTriedSave(true));

  expect(result.current.state.name).toBe("House");
  expect(result.current.triedSave).toBe(true);
});
