import { routineTemplateKeys } from "@application/queryKeys/routineTemplateKeys";
import { invalidateFetcherData } from "@infrastructure/fetcher";

// A template write moves the templates list and every template detail.
async function invalidateRoutineTemplates() {
  await invalidateFetcherData(routineTemplateKeys.all());
}

export default invalidateRoutineTemplates;
