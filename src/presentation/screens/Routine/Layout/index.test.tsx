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

it("SHOULD register today, the list, the Split screen, the templates AND the detail as the screens of the tab", () => {
  render(<RoutineLayout />);

  expect(mockScreens).toEqual([
    "today",
    "week",
    "overdue",
    "index",
    "balance",
    "templates",
    "detail/[id]",
  ]);
});
