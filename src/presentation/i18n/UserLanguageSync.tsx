import useSyncUserLanguage from "./useSyncUserLanguage";

// Renders nothing: keeps the language of the logged user in step with the API (fix 14).
function UserLanguageSync() {
  useSyncUserLanguage();

  return null;
}

export default UserLanguageSync;
