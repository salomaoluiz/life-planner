import { act, renderHook } from "@tests";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import { captureException } from "@infrastructure/monitoring";

import useSyncUserLanguage from "./useSyncUserLanguage";
import useTranslationLocale from "./useTranslationLocale";

jest.mock("@application/providers/user");
jest.mock("@application/useCases", () => ({
  useCases: { syncUserLanguageUseCase: { execute: jest.fn() } },
}));
jest.mock("@infrastructure/monitoring", () => ({
  captureException: jest.fn(),
}));
jest.mock("./useTranslationLocale");

const execute = jest.mocked(useCases.syncUserLanguageUseCase.execute);
const changeLocale = jest.fn();

function givenProfile(profile?: { id: string; language?: null | string }) {
  jest
    .mocked(useUser)
    .mockReturnValue({ data: profile ? { profile } : undefined } as never);
}

beforeEach(() => {
  jest.clearAllMocks();
  execute.mockResolvedValue({});
  jest.mocked(useTranslationLocale).mockReturnValue({
    changeLocale,
    getLocale: () => ({ languageTag: "en-US" }),
  } as never);
});

async function run() {
  const hook = renderHook(() => useSyncUserLanguage());
  await act(async () => {});

  return hook;
}

it("SHOULD apply the server language WHEN the use case asks for it", async () => {
  givenProfile({ id: "u1", language: "pt-BR" });
  execute.mockResolvedValue({ apply: "pt-BR" });

  await run();

  expect(execute).toHaveBeenCalledWith({
    serverLanguage: "pt-BR",
    shownLanguage: "en-US",
  });
  expect(changeLocale).toHaveBeenCalledWith("pt-BR");
});

it("SHOULD send the shown language WHEN the server has none", async () => {
  givenProfile({ id: "u1", language: null });

  await run();

  expect(execute).toHaveBeenCalledWith({
    serverLanguage: null,
    shownLanguage: "en-US",
  });
  expect(changeLocale).not.toHaveBeenCalled();
});

it("SHOULD do nothing WHEN logged out", async () => {
  givenProfile(undefined);

  await run();

  expect(execute).not.toHaveBeenCalled();
});

it("SHOULD do nothing WHEN the profile has no known language", async () => {
  givenProfile({ id: "u1" });

  await run();

  expect(execute).not.toHaveBeenCalled();
});

it("SHOULD sync once per user, again after a logout", async () => {
  givenProfile({ id: "u1", language: "en-US" });
  const { rerender } = await run();

  rerender({});
  await act(async () => {});
  expect(execute).toHaveBeenCalledTimes(1);

  givenProfile(undefined);
  rerender({});
  givenProfile({ id: "u1", language: "en-US" });
  rerender({});
  await act(async () => {});

  expect(execute).toHaveBeenCalledTimes(2);
});

it("SHOULD capture a failure instead of throwing", async () => {
  givenProfile({ id: "u1", language: "pt-BR" });
  const error = new Error("boom");
  execute.mockRejectedValue(error);

  await run();

  expect(captureException).toHaveBeenCalledWith(error);
});
