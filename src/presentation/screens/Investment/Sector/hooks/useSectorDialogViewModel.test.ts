import { act, renderHook } from "@tests";

import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { makeReviewContext } from "@screens/Investment/Reviews/mocks/fixtures";

import useSectorDialogViewModel, {
  SectorDialogAsset,
} from "./useSectorDialogViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentReviewContextUseCase: { execute: jest.fn(), uniqueName: "c" },
    updateInvestmentAssetUseCase: { execute: jest.fn(), uniqueName: "u" },
  },
}));

const context = new UseQueryFixture<unknown>();
const save = new UseMutationFixture();
const onClose = jest.fn();
const asset: SectorDialogAsset = {
  assetClass: InvestmentAssetClass.BR_STOCK,
  id: "asset-1",
  name: "Test Bank",
  sector: "Test banks",
  sectorSource: "AUTO",
  ticker: "TEST3",
};

beforeEach(() => {
  jest.clearAllMocks();
  context.reset().withData(makeReviewContext());
  save.reset();
  jest.mocked(useQuery).mockImplementation((() => context.build()) as never);
  jest.mocked(useMutation).mockImplementation((() => save.build()) as never);
});

function setup(overrides: Partial<SectorDialogAsset> = {}, visible = true) {
  return renderHook(() =>
    useSectorDialogViewModel({
      asset: { ...asset, ...overrides },
      onClose,
      visible,
    }),
  );
}

it("SHOULD start from the current sector AND list the sectors the owner already uses", () => {
  const { result } = setup();

  expect(result.current.text).toBe("Test banks");
  expect(result.current.sectors).toEqual(["Test banks", "Test energy"]);
  expect(result.current.canSave).toBe(false);
});

it("SHOULD save the typed sector trimmed (manual) AND a chip fills the field", () => {
  const { result } = setup();

  act(() => result.current.onChange("  Test energy  "));
  expect(result.current.canSave).toBe(true);
  act(() => result.current.onSave());
  expect(save.value.mutate).toHaveBeenCalledWith({
    id: "asset-1",
    sector: "Test energy",
  });

  act(() => result.current.onChip("Test utilities"));
  expect(result.current.text).toBe("Test utilities");
});

it("SHOULD clear the sector WHEN the field is emptied", () => {
  const { result } = setup();

  act(() => result.current.onChange("   "));
  act(() => result.current.onSave());

  expect(save.value.mutate).toHaveBeenCalledWith({
    id: "asset-1",
    sector: null,
  });
});

it("SHOULD refuse more than 60 characters AND an unchanged value", () => {
  const { result } = setup();

  act(() => result.current.onChange("x".repeat(61)));
  expect(result.current.tooLong).toBe(true);
  expect(result.current.canSave).toBe(false);
  act(() => result.current.onSave());
  expect(save.value.mutate).not.toHaveBeenCalled();

  act(() => result.current.onChange("Test banks"));
  act(() => result.current.onSave());
  expect(save.value.mutate).not.toHaveBeenCalled();
});

it("SHOULD offer the way back to the automatic sector only for a manual sector of a B3 class", () => {
  expect(setup().result.current.canBackToAuto).toBe(false);
  expect(setup({ sectorSource: "MANUAL" }).result.current.canBackToAuto).toBe(
    true,
  );
  expect(
    setup({
      assetClass: InvestmentAssetClass.FOREIGN_STOCK,
      sectorSource: "MANUAL",
    }).result.current.canBackToAuto,
  ).toBe(false);

  const { result } = setup({ sectorSource: "MANUAL" });

  act(() => result.current.onBackToAuto());
  expect(save.value.mutate).toHaveBeenCalledWith({
    id: "asset-1",
    sectorAuto: true,
  });
});

it("SHOULD refresh the investment data AND close WHEN saved", () => {
  save.withStatus("success");
  setup();

  expect(invalidateInvestments).toHaveBeenCalled();
  expect(save.value.reset).toHaveBeenCalled();
  expect(onClose).toHaveBeenCalled();
});

it("SHOULD show the failure of the save", () => {
  save.withError();

  expect(setup().result.current.failure?.key).toBe("common.errors.generic");
});

it("SHOULD forget what was typed WHEN the dialog opens again", () => {
  const { rerender, result } = renderHook(
    (props: { visible: boolean }) =>
      useSectorDialogViewModel({ asset, onClose, visible: props.visible }),
    { initialProps: { visible: true } },
  );

  act(() => result.current.onChange("Typed"));
  expect(result.current.text).toBe("Typed");
  rerender({ visible: false });
  rerender({ visible: true });
  expect(result.current.text).toBe("Test banks");
});

it("SHOULD not save an unchanged OR too long sector", () => {
  const { result } = setup();

  act(() => result.current.onSave());
  act(() => result.current.onChange("x".repeat(61)));
  act(() => result.current.onSave());

  expect(save.value.mutate).not.toHaveBeenCalled();
});

it("SHOULD start empty WHEN the asset has no sector AND no stored context", () => {
  context.reset();
  const { result } = setup({ sector: null, sectorSource: null });

  expect(result.current.text).toBe("");
  expect(result.current.sectors).toEqual([]);
});

it("SHOULD fetch the review context of the asset for today", async () => {
  const { useCases } = jest.requireMock("@application/useCases");

  setup();
  const options = jest.mocked(useQuery).mock.calls[0]?.[0] as unknown as {
    fetch: () => Promise<unknown>;
  };

  await options.fetch();

  expect(
    useCases.getInvestmentReviewContextUseCase.execute,
  ).toHaveBeenCalledWith(expect.objectContaining({ assetId: "asset-1" }));
});

it("SHOULD send the way back to the automatic sector", () => {
  const { result } = setup({ sectorSource: "MANUAL" });

  act(() => result.current.onBackToAuto());

  expect(save.value.mutate).toHaveBeenCalledWith({
    id: "asset-1",
    sectorAuto: true,
  });
});
