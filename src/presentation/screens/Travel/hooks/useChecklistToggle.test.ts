import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { ChecklistState } from "@domain/entities/travel/TripChecklistEntities";

import { checklistItemFixture } from "../mocks/fixtures";
import invalidateTravel from "./invalidateTravel";
import useChecklistToggle from "./useChecklistToggle";

jest.mock("./invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    clearChecklistItemDoneUseCase: { execute: jest.fn() },
    setChecklistItemDoneUseCase: { execute: jest.fn() },
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest
    .mocked(useCases.setChecklistItemDoneUseCase.execute)
    .mockResolvedValue({} as never);
  jest
    .mocked(useCases.clearChecklistItemDoneUseCase.execute)
    .mockResolvedValue({} as never);
});

describe("useChecklistToggle (spec 155 FR 8)", () => {
  it("SHOULD tick a pending item AND read the lists again", async () => {
    const { result } = renderHook(() => useChecklistToggle());

    await act(async () =>
      result.current.toggle(checklistItemFixture({ id: "a" })),
    );

    expect(useCases.setChecklistItemDoneUseCase.execute).toHaveBeenCalledWith(
      "a",
    );
    expect(invalidateTravel).toHaveBeenCalled();
    expect(result.current.overlay).toEqual({});
    expect(result.current.failed).toBe(false);
  });
  it("SHOULD untick a done item", async () => {
    const { result } = renderHook(() => useChecklistToggle());

    await act(async () =>
      result.current.toggle(
        checklistItemFixture({ id: "a", state: ChecklistState.DONE }),
      ),
    );

    expect(useCases.clearChecklistItemDoneUseCase.execute).toHaveBeenCalledWith(
      "a",
    );
  });
  it("SHOULD keep a ticked row WHEN asked to (the section) AND drop it on an unticked one", async () => {
    const { result } = renderHook(() => useChecklistToggle(true));

    await act(async () =>
      result.current.toggle(checklistItemFixture({ id: "a" })),
    );
    expect(result.current.overlay).toEqual({ a: true });

    await act(async () =>
      result.current.toggle(
        checklistItemFixture({ id: "a", state: ChecklistState.DONE }),
      ),
    );
    expect(result.current.overlay).toEqual({});
  });
  it("SHOULD roll back AND raise the failure WHEN the call fails", async () => {
    jest
      .mocked(useCases.setChecklistItemDoneUseCase.execute)
      .mockRejectedValue(new Error("x"));
    const { result } = renderHook(() => useChecklistToggle());

    await act(async () =>
      result.current.toggle(checklistItemFixture({ id: "a" })),
    );

    expect(result.current.overlay).toEqual({});
    expect(result.current.failed).toBe(true);

    act(() => result.current.onDismissFailure());
    expect(result.current.failed).toBe(false);
  });
});
