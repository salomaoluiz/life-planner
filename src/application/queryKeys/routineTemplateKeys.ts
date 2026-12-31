// Spec 184: the templates live under their own root (every template write invalidates it; a routine write does not
// refetch it). Creating a routine or adding tasks invalidates the routines root.
type Key = string[];

const ROOT = "routineTemplates";

export const routineTemplateKeys = {
  all: (): Key => [ROOT],
  detail: (id: string): Key => [ROOT, "detail", id],
  list: (locale: string): Key => [ROOT, "list", locale],
};
