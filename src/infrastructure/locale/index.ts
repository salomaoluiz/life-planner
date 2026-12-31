// Language tag of the device (for example "pt-BR"), used to pick the app language of a fresh install (fix 14).
export function getDeviceLocaleTag(): string {
  // E2E runs (dev-only, same flag as the /e2e-login route): the Maestro Chrome takes the language of the Mac it runs
  // on, so the device language is pinned to en-US to keep the flows deterministic.
  if (__DEV__ && process.env.EXPO_PUBLIC_E2E_LOGIN === "true") {
    return "en-US";
  }

  try {
    return Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    return "en-US";
  }
}
