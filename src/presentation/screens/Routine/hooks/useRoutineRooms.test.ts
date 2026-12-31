import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";

import useRoutineRooms from "./useRoutineRooms";

jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "pt-BR" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: { getRoutineRoomsUseCase: { execute: jest.fn() } },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({} as never);
});

it("SHOULD key the rooms by owner AND read them in the locale of the app", async () => {
  renderHook(() =>
    useRoutineRooms({ ownerId: "fam-1", ownerType: OwnerType.FAMILY }),
  );

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual(["routineRooms", "list", "fam-1"]);
  expect(call.enabled).toBe(true);

  await call.fetch();

  expect(useCases.getRoutineRoomsUseCase.execute).toHaveBeenCalledWith({
    locale: "pt-BR",
    ownerId: "fam-1",
    ownerType: OwnerType.FAMILY,
  });
});

it("SHOULD NOT read without an owner OR when disabled", () => {
  renderHook(() => useRoutineRooms({}));
  renderHook(() => useRoutineRooms({ enabled: false, ownerId: "u-1" }));

  const calls = jest.mocked(useQuery).mock.calls;

  expect(calls[0][0].enabled).toBe(false);
  expect(calls[1][0].enabled).toBe(false);
});
