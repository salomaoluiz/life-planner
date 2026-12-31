import { act, render, screen } from "@tests";

import { useCases } from "@application/useCases";
import { SelectField, Toast } from "@components";
import { captureException } from "@infrastructure/monitoring";
import { useTranslationLocale } from "@presentation/i18n";

import Language from "./";

jest.mock("@application/useCases", () => ({
  useCases: { updateUserLanguageUseCase: { execute: jest.fn() } },
}));
jest.mock("@infrastructure/monitoring", () => ({
  captureException: jest.fn(),
}));

const changeLocale = jest.fn();
const updateLanguage = jest.mocked(useCases.updateUserLanguageUseCase.execute);

beforeEach(() => {
  jest.clearAllMocks();
  updateLanguage.mockResolvedValue({} as never);
  jest.mocked(useTranslationLocale).mockReturnValue({
    availableLanguages: ["en-US", "pt-BR"],
    changeLocale,
    getLocale: () => ({ languageTag: "en-US" }),
  } as never);
});

it("SHOULD render the title and one option per available language", () => {
  render(<Language />);

  expect(screen.UNSAFE_getByType(SelectField).props.label).toBe(
    "configurations.configs.language.title",
  );
  expect(screen.UNSAFE_getByType(SelectField).props.options).toEqual([
    { label: "en-US", value: "en-US" },
    { label: "pt-BR", value: "pt-BR" },
  ]);
});

it("SHOULD select the current locale", () => {
  render(<Language />);

  expect(screen.UNSAFE_getByType(SelectField).props.value).toBe("en-US");
});

it("SHOULD change the locale and the selection WHEN another language is picked", () => {
  render(<Language />);

  act(() => {
    screen.UNSAFE_getByType(SelectField).props.onChange("pt-BR");
  });

  expect(changeLocale).toHaveBeenCalledWith("pt-BR");
  expect(screen.UNSAFE_getByType(SelectField).props.value).toBe("pt-BR");
});

it("SHOULD send the language to the API WHEN another language is picked", async () => {
  render(<Language />);

  await act(async () => {
    screen.UNSAFE_getByType(SelectField).props.onChange("pt-BR");
  });

  expect(updateLanguage).toHaveBeenCalledWith({ language: "pt-BR" });
  expect(screen.UNSAFE_getByType(Toast).props.visible).toBe(false);
});

it("SHOULD keep the language applied and show the error toast WHEN the API fails", async () => {
  const error = new Error("offline");
  updateLanguage.mockRejectedValueOnce(error);
  render(<Language />);

  await act(async () => {
    screen.UNSAFE_getByType(SelectField).props.onChange("pt-BR");
  });

  expect(changeLocale).toHaveBeenCalledWith("pt-BR");
  expect(screen.UNSAFE_getByType(SelectField).props.value).toBe("pt-BR");
  expect(captureException).toHaveBeenCalledWith(error);
  expect(screen.UNSAFE_getByType(Toast).props.visible).toBe(true);
});

it("SHOULD not call the API for a language the API does not accept", async () => {
  render(<Language />);

  await act(async () => {
    screen.UNSAFE_getByType(SelectField).props.onChange("fr-FR");
  });

  expect(updateLanguage).not.toHaveBeenCalled();
});
