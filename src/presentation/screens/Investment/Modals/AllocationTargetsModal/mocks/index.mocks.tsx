import { render } from "@tests";

import AllocationTargetsModal from "../";
import {
  AllocationTargetsModalVM,
  useAllocationTargetsModalViewModel,
} from "../hooks";

jest.mock("../hooks");

const defaultViewModel: AllocationTargetsModalVM = {
  canSave: true,
  failure: undefined,
  hasInvalid: false,
  isLoading: false,
  isNotFound: false,
  isSaving: false,
  missingBp: 0,
  onChange: jest.fn(),
  onClose: jest.fn(),
  onSave: jest.fn(),
  preview: [{ assetClass: "BR_STOCK" as never, share: 1 }],
  rows: [
    {
      assetClass: "BR_STOCK" as never,
      bp: 10000,
      currentBp: 3800,
      invalid: false,
      text: "100",
    },
    {
      assetClass: "PRIVATE" as never,
      bp: null,
      currentBp: null,
      invalid: false,
      text: "",
    },
  ],
  sumBp: 10000,
};

function setup(overrides: Partial<AllocationTargetsModalVM> = {}) {
  const vm = { ...defaultViewModel, ...overrides };
  jest.mocked(useAllocationTargetsModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<AllocationTargetsModal />) };
}

export { defaultViewModel, setup };
