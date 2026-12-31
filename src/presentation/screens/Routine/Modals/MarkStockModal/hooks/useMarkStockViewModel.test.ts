import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import {
  flashText,
  useRoutineFlash,
} from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";

import { routineFixture, taskFixture } from "../../../mocks/fixtures";
import useMarkStockViewModel from "./useMarkStockViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    setRoutineMarkUseCase: { execute: jest.fn(), uniqueName: "set-mark" },
  },
}));

const mutate = jest.fn();
const task = taskFixture({
  id: "t-1",
  name: "Clean the bathroom",
  stockItems: [
    {
      description: "Disinfectant",
      forecastEmptyDate: null,
      itemId: "item-1",
      quantity: 0.05,
      state: "OUT",
      stockQuantity: 0,
      timesLeft: 0,
      unit: "liter",
    },
    {
      description: "Sponge",
      forecastEmptyDate: null,
      itemId: "item-2",
      quantity: 1,
      state: "OK",
      stockQuantity: 5,
      timesLeft: 5,
      unit: "unit",
    },
  ],
  stockMode: "ASK",
});

function setup(mutation: Record<string, unknown> = {}) {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    dueDate: "2026-12-24",
    routineId: "r-1",
    taskId: "t-1",
  });
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: { archivedTasks: [], item: routineFixture(), tasks: [task] },
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => ({
    flash: useRoutineFlash(),
    vm: useMarkStockViewModel(),
  }));
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD title the modal with the task AND start every card at the quantity of its link", () => {
  const { result } = setup();

  expect(result.current.vm.title).toBe(
    'routines.stock.ask.title {"name":"Clean the bathroom"}',
  );
  expect(result.current.vm.cards.map((card) => card.text)).toEqual(["50", "1"]);
  expect(result.current.vm.cards.map((card) => card.unitLabel)).toEqual([
    "mL",
    "un",
  ]);
});

it("SHOULD write nothing before the confirm AND send the item ids WHEN nothing changed", () => {
  const { result } = setup();

  expect(mutate).not.toHaveBeenCalled();

  act(() => result.current.vm.onSubmit());

  expect(mutate).toHaveBeenCalledWith([
    { itemId: "item-1" },
    { itemId: "item-2" },
  ]);
});

it("SHOULD dim a skipped card AND leave its quantity out of the body", () => {
  const { result } = setup();

  act(() => result.current.vm.onQuantityChange("item-1", "30"));
  act(() => result.current.vm.onToggleSkip("item-2"));

  expect(result.current.vm.cards[1].skipped).toBe(true);

  act(() => result.current.vm.onSubmit());

  expect(mutate).toHaveBeenCalledWith([
    { itemId: "item-1", quantity: 0.03 },
    { itemId: "item-2", skip: true },
  ]);

  act(() => result.current.vm.onToggleSkip("item-2"));

  expect(result.current.vm.cards[1].skipped).toBe(false);
});

it("SHOULD still confirm WHEN every item is skipped", () => {
  const { result } = setup();

  act(() => result.current.vm.onToggleSkip("item-1"));
  act(() => result.current.vm.onToggleSkip("item-2"));
  act(() => result.current.vm.onSubmit());

  expect(mutate).toHaveBeenCalledWith([
    { itemId: "item-1", skip: true },
    { itemId: "item-2", skip: true },
  ]);
});

it("SHOULD refuse a quantity of zero AND say so", () => {
  const { result } = setup();

  act(() => result.current.vm.onQuantityChange("item-2", "0"));
  act(() => result.current.vm.onSubmit());

  expect(mutate).not.toHaveBeenCalled();
  expect(result.current.vm.errorKey).toBe(
    "routines.errors.STOCK_QUANTITY_INVALID",
  );
});

it("SHOULD show the refusal of the API", () => {
  const { result } = setup({
    error: new RoutineRefused("CONSUMPTION_ITEM_NOT_LINKED"),
  });

  expect(result.current.vm.errorKey).toBe(
    "routines.errors.CONSUMPTION_ITEM_NOT_LINKED",
  );
});

it("SHOULD hand what was taken out to the screen below, with the undo target, AND close", () => {
  const consumption = [
    {
      consumed: 0.05,
      description: "Disinfectant",
      fromExpiredLot: false,
      itemId: "item-1",
      outOfStock: false,
      remaining: 0.95,
      requested: 0.05,
      unit: "liter" as const,
    },
  ];
  const { result } = setup({ data: { consumption }, status: "success" });

  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(result.current.flash.flash).toEqual(
    expect.objectContaining({
      consumption,
      message: "routines.markStock.toast",
      name: "Clean the bathroom",
      undo: { dueDate: "2026-12-24", taskId: "t-1" },
    }),
  );
  expect(
    flashText(result.current.flash.flash as never, (key: string) => key),
  ).toBe("routines.stock.toast.took");
});

it("SHOULD cancel without writing", () => {
  const { result } = setup();

  act(() => result.current.vm.onCancel());

  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(mutate).not.toHaveBeenCalled();
});
