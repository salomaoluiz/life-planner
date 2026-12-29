import { router, usePathname } from "expo-router";

import { render } from "@tests";

import useVisibleRoutineSections from "@screens/Routine/hooks/useVisibleRoutineSections";
import { ROUTINE_SECTIONS } from "@screens/Routine/Layout/models/routineSections";

import SectionPicker from "../";

jest.mock("expo-router", () => ({
  router: { back: jest.fn(), replace: jest.fn() },
  usePathname: jest.fn(),
}));

jest.mock("@screens/Routine/hooks/useVisibleRoutineSections");

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useVisibleRoutineSections).mockReturnValue(ROUTINE_SECTIONS);
});

function setup(pathname = "/financial/transaction") {
  jest.mocked(usePathname).mockReturnValue(pathname);

  return render(<SectionPicker />);
}

const spies = {
  back: jest.mocked(router.back),
  replace: jest.mocked(router.replace),
};

export { setup, spies, useVisibleRoutineSections };
