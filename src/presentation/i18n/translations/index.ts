import { AVAILABLE_LANGUAGES } from "@domain/entities/configs/languages";

import enUS from "./en-US";
import ptBR from "./pt-BR";

export const translations = {
  "en-US": enUS,
  "pt-BR": ptBR,
};

export const availableLanguages = AVAILABLE_LANGUAGES;

export const fallbackLanguage = "en-US";
