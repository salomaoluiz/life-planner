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
  hasInvalidLimit: false,
  isLoading: false,
  isNotFound: false,
  isSaving: false,
  missingBp: 0,
  onChange: jest.fn(),
  onClose: jest.fn(),
  onMaxChange: jest.fn(),
  onPortfolioChange: jest.fn(),
  onSave: jest.fn(),
  portfolioInvalid: false,
  portfolioText: "10",
  preview: [{ assetClass: "BR_STOCK" as never, share: 1 }],
  rows: [
    {
      assetClass: "BR_STOCK" as never,
      bp: 10000,
      currentBp: 3800,
      invalid: false,
      maxBp: 2000,
      maxInvalid: false,
      maxText: "20",
      text: "100",
    },
    {
      assetClass: "PRIVATE" as never,
      bp: null,
      currentBp: null,
      invalid: false,
      maxBp: null,
      maxInvalid: false,
      maxText: "",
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
