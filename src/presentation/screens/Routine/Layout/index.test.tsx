import { render } from "@tests";

import RoutineLayout from "./index";

const mockScreens: string[] = [];

jest.mock("expo-router", () => {
  function Stack({ children }: { children?: unknown }) {
    return children;
  }

  Stack.Screen = function Screen({ name }: { name: string }) {
    mockScreens.push(name);

    return null;
  };

  return { Stack };
});

it("SHOULD register the list AND the detail as the two screens of the tab", () => {
  render(<RoutineLayout />);

  expect(mockScreens).toEqual(["index", "detail/[id]"]);
});
