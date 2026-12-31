import { useProviderLoader } from "@providers/loader";

import useSyncUserLanguage from "./useSyncUserLanguage";

function LanguageSync() {
  useSyncUserLanguage();

  return null;
}

// Renders nothing: keeps the language of the logged user in step with the API (fix 14). It waits for the app
// loader: its translation hook suspends until i18n is initialised, and that happens only after the tree commits.
function UserLanguageSync() {
  const { isLoading } = useProviderLoader();

  return isLoading ? null : <LanguageSync />;
}

export default UserLanguageSync;
