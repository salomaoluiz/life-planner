import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";

import { packingItemFixture } from "../mocks/fixtures";
import invalidateTravel from "./invalidateTravel";
import usePackingToggle from "./usePackingToggle";

jest.mock("./invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    clearPackingItemPackedUseCase: { execute: jest.fn() },
    setPackingItemPackedUseCase: { execute: jest.fn() },
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest
    .mocked(useCases.setPackingItemPackedUseCase.execute)
    .mockResolvedValue({} as never);
  jest
    .mocked(useCases.clearPackingItemPackedUseCase.execute)
    .mockResolvedValue({} as never);
});

describe("usePackingToggle (spec 156 FR 12)", () => {
  it("SHOULD tick an unpacked item AND read the lists again", async () => {
    const { result } = renderHook(() => usePackingToggle());

    await act(async () =>
      result.current.toggle(packingItemFixture({ id: "a" })),
    );

    expect(useCases.setPackingItemPackedUseCase.execute).toHaveBeenCalledWith(
      "a",
    );
    expect(invalidateTravel).toHaveBeenCalled();
    expect(result.current.overlay).toEqual({});
    expect(result.current.failed).toBe(false);
  });
  it("SHOULD untick a packed item", async () => {
    const { result } = renderHook(() => usePackingToggle());

    await act(async () =>
      result.current.toggle(
        packingItemFixture({ id: "a", packedAt: "2026-12-05T10:00:00.000Z" }),
      ),
    );

    expect(useCases.clearPackingItemPackedUseCase.execute).toHaveBeenCalledWith(
      "a",
    );
  });
  it("SHOULD roll back AND flag the failure WHEN the call fails, then dismiss it", async () => {
    jest
      .mocked(useCases.setPackingItemPackedUseCase.execute)
      .mockRejectedValue(new Error("boom"));

    const { result } = renderHook(() => usePackingToggle());

    await act(async () =>
      result.current.toggle(packingItemFixture({ id: "a" })),
    );

    expect(result.current.failed).toBe(true);
    expect(result.current.overlay).toEqual({});

    act(() => result.current.onDismissFailure());
    expect(result.current.failed).toBe(false);
  });
});
