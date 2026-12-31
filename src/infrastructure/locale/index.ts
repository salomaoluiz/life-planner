// Language tag of the device (for example "pt-BR"), used to pick the app language of a fresh install (fix 14).
export function getDeviceLocaleTag(
  e2ePinned = process.env.EXPO_PUBLIC_E2E_LOGIN === "true",
): string {
  // E2E runs (same flag as the /e2e-login route, false in production): the Maestro Chrome takes the language of the Mac it runs
  // on, so the device language is pinned to en-US to keep the flows deterministic.
  if (e2ePinned) {
    return "en-US";
  }

  try {
    return Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    return "en-US";
  }
}
