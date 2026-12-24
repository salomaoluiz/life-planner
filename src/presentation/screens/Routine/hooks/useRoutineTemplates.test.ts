import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutineTemplate from "./useRoutineTemplate";
import useRoutineTemplates from "./useRoutineTemplates";

jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "pt-BR" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getRoutineTemplatesUseCase: { execute: jest.fn() },
    getRoutineTemplateUseCase: { execute: jest.fn() },
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({} as never);
});

it("SHOULD key the templates by locale AND honour enabled", async () => {
  renderHook(() => useRoutineTemplates({ enabled: false }));

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual(["routineTemplates", "list", "pt-BR"]);
  expect(call.enabled).toBe(false);

  await call.fetch();

  expect(useCases.getRoutineTemplatesUseCase.execute).toHaveBeenCalledWith({
    locale: "pt-BR",
  });
});

it("SHOULD read one template only with an id", async () => {
  renderHook(() => useRoutineTemplate("t-1"));
  renderHook(() => useRoutineTemplate());

  const calls = jest.mocked(useQuery).mock.calls;

  expect(calls[0][0].cacheKey).toEqual(["routineTemplates", "detail", "t-1"]);
  expect(calls[0][0].enabled).toBe(true);
  expect(calls[1][0].enabled).toBe(false);

  await calls[0][0].fetch();

  expect(useCases.getRoutineTemplateUseCase.execute).toHaveBeenCalledWith(
    "t-1",
  );
});
