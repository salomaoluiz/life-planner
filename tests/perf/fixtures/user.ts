const USER_ID = "8a6e0804-2bd0-4672-b79d-d97027f9071a";

// `language: null` as the API sends it for a user who never chose one (fix 14); without it the cached
// profile counts as old and `/user/me` is fetched again.
const me = {
  email: "test@example.com",
  id: USER_ID,
  language: null,
  name: "Test User",
};

export { me, USER_ID };
