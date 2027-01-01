import {
  ActionRefused,
  ApiBusinessError,
  BusinessError,
  FamilyArchived,
  FieldInvalid,
  FinancialNotFound,
  FinancialOwnerNotAllowed,
  GenericError,
  SeriesManagedByRoutine,
} from "@domain/entities/errors";
import { captureMessage } from "@infrastructure/monitoring";

const ARCHIVED_FAMILY_MESSAGE = "Family is archived";

interface Options {
  conflict?: (
    details: Record<string, number>,
    body: Record<string, unknown>,
  ) => BusinessError | undefined;
  fields?: Record<string, unknown>;
  unprocessable?: (message: string) => BusinessError | undefined;
}

function handleFinancialApiError(
  error: unknown,
  context: Record<string, unknown>,
  options: Options = {},
): never {
  if (error instanceof ApiBusinessError) {
    // Spec 188 FR 14: a series-wide write on a series a routine task drives (`routineId` and `taskId` at the top of the body).
    if (
      error.statusCode === 422 &&
      error.body?.code === "SERIES_MANAGED_BY_ROUTINE"
    ) {
      throw new SeriesManagedByRoutine(
        typeof error.body.routineId === "string"
          ? error.body.routineId
          : undefined,
        typeof error.body.taskId === "string" ? error.body.taskId : undefined,
      );
    }

    const mapped = mapStatus(
      error.statusCode,
      error.message,
      error.details,
      error.body,
      options,
    );

    if (mapped) {
      throw mapped;
    }

    // Fix 18 FR 9-10: an unknown 422 of a write stays inside the form and is reported; never the generic boundary.
    // A read (GET) has no form to keep it in (previews, closings, calendars can answer 422): it stays generic.
    if (error.statusCode === 422 && error.method !== "GET") {
      throw refusedAction(error, context);
    }
  } else if (error instanceof BusinessError) {
    throw error;
  }

  const genericError = new GenericError();
  genericError.addContext({ ...context, error });
  throw genericError;
}

function mapStatus(
  statusCode: number,
  message: string,
  details: Record<string, number>,
  body: Record<string, unknown>,
  options: Options,
): BusinessError | undefined {
  switch (statusCode) {
    case 400:
      // Fix-6: the API names the refused fields in `details`; without them the sent fields are the best guess.
      return new FieldInvalid(refusedFields(body) ?? options.fields ?? {});
    case 403:
      return new FinancialOwnerNotAllowed();
    case 404:
      return new FinancialNotFound();
    case 409:
      return options.conflict?.(details, body);
    case 422:
      // Any write on an archived family (spec 042); a datasource mapping wins for its own messages.
      return (
        options.unprocessable?.(message) ??
        (message === ARCHIVED_FAMILY_MESSAGE ? new FamilyArchived() : undefined)
      );
    default:
      return undefined;
  }
}

// The report carries where and why, never the request body or its values.
function refusedAction(
  error: ApiBusinessError,
  context: Record<string, unknown>,
): ActionRefused {
  const code =
    typeof error.body?.code === "string" ? error.body.code : undefined;
  const path =
    typeof error.body?.path === "string" ? error.body.path : undefined;

  captureMessage(
    "API refused an action with an unmapped 422",
    {
      apiCode: code,
      apiMessage: error.message,
      datasource: context.datasource,
      path,
      status: error.statusCode,
    },
    "warning",
  );

  return new ActionRefused(error.message, code);
}

// `details: [{ field }]` of a 400 → the top-level names of the refused fields (an empty path is a whole-body rule).
function refusedFields(
  body: Record<string, unknown>,
): Record<string, true> | undefined {
  if (!Array.isArray(body.details)) {
    return undefined;
  }

  const names = body.details
    .map((detail: unknown) =>
      typeof detail === "object" && detail !== null && "field" in detail
        ? String((detail as { field: unknown }).field).split(".")[0]
        : "",
    )
    .filter((name) => name !== "");

  return names.length > 0
    ? Object.fromEntries(names.map((name) => [name, true as const]))
    : undefined;
}

export default handleFinancialApiError;
