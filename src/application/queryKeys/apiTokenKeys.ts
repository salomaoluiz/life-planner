// Spec 165: every API token query key lives here, under one root, so a token write invalidates the Integrations screen.
type Key = string[];

const ROOT = "apiToken";

export const apiTokenKeys = {
  all: (): Key => [ROOT],
  list: (): Key => [ROOT, "list"],
};
