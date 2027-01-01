export const AVAILABLE_LANGUAGES = ["en-US", "pt-BR"] as const;

export type Language = (typeof AVAILABLE_LANGUAGES)[number];

export function isLanguage(value: unknown): value is Language {
  return (AVAILABLE_LANGUAGES as readonly unknown[]).includes(value);
}

// Fix 14 FR 7: a device in Portuguese opens in pt-BR, any other device opens in en-US.
export function resolveDeviceLanguage(tag?: string): Language {
  return tag?.toLowerCase().startsWith("pt") ? "pt-BR" : "en-US";
}
