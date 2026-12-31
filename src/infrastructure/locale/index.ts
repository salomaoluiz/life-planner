// Language tag of the device (for example "pt-BR"), used to pick the app language of a fresh install (fix 14).
export function getDeviceLocaleTag(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    return "en-US";
  }
}
