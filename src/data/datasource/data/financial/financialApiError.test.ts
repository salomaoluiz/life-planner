import {
  ActionRefused,
  ApiBusinessError,
  ConnectivityError,
  FamilyArchived,
  FieldInvalid,
  FinancialNotFound,
  FinancialOwnerNotAllowed,
  GenericError,
  SeriesManagedByRoutine,
  UserNotLoggedError,
} from "@domain/entities/errors";
import { captureMessage } from "@infrastructure/monitoring";

import { mocks, setupThrowable } from "./mocks/financialApiError.mocks";

jest.mock("@infrastructure/monitoring", () => ({ captureMessage: jest.fn() }));

beforeEach(() => {
  jest.clearAllMocks();
});

it("SHOULD map 400 to FieldInvalid naming the sent fields", () => {
  const error = setupThrowable(new ApiBusinessError("Validation Failed", 400), {
    fields: { name: "x" },
  });

  expect(error).toBeInstanceOf(FieldInvalid);
  expect(error).toHaveProperty("message", "The field name are invalid");
});

it("SHOULD map 400 to FieldInvalid naming the fields of `details` instead of the sent ones (fix-6)", () => {
  const error = setupThrowable(
    new ApiBusinessError(
      "Validation Failed",
      400,
      {},
      {
        details: [
          { code: "invalid_type", field: "accountId", message: "x" },
          {
            code: "unrecognized_keys",
            field: "frequency.interval",
            message: "y",
          },
        ],
      },
    ),
    { fields: { name: "x" } },
  );

  expect(error).toBeInstanceOf(FieldInvalid);
  expect((error as FieldInvalid).fields).toEqual(["accountId", "frequency"]);
});

it("SHOULD map 400 to FieldInvalid even without fields", () => {
  expect(
    setupThrowable(new ApiBusinessError("Validation Failed", 400)),
  ).toBeInstanceOf(FieldInvalid);
});

it("SHOULD map 403 to FinancialOwnerNotAllowed AND 404 to FinancialNotFound", () => {
  expect(setupThrowable(new ApiBusinessError("Forbidden", 403))).toBeInstanceOf(
    FinancialOwnerNotAllowed,
  );
  expect(setupThrowable(new ApiBusinessError("Not Found", 404))).toBeInstanceOf(
    FinancialNotFound,
  );
});

it("SHOULD map 409 with the conflict factory of the call", () => {
  const error = setupThrowable(new ApiBusinessError("Conflict", 409), {
    conflict: () => new mocks.TestConflict(),
  });

  expect(error).toBeInstanceOf(mocks.TestConflict);
});

it("SHOULD wrap an unmapped status (409 without a factory, 418) in GenericError", () => {
  expect(setupThrowable(new ApiBusinessError("Conflict", 409))).toBeInstanceOf(
    GenericError,
  );
  expect(setupThrowable(new ApiBusinessError("Teapot", 418))).toBeInstanceOf(
    GenericError,
  );
});

it.each([
  ["ConnectivityError", new ConnectivityError()],
  ["UserNotLoggedError", new UserNotLoggedError()],
  ["FieldInvalid", new FieldInvalid({ value: "x" })],
])("SHOULD re-throw %s untouched", (_name, error) => {
  expect(setupThrowable(error)).toBe(error);
});

it("SHOULD wrap unknown errors in GenericError with the call context", () => {
  const error = setupThrowable(new Error("boom"));

  expect(error).toBeInstanceOf(GenericError);
  expect(error).toHaveProperty("context", {
    ...mocks.context,
    error: expect.any(Error),
  });
});

it("SHOULD turn an unknown 422 into ActionRefused AND report it once without the request body (fix 18)", () => {
  const error = setupThrowable(
    new ApiBusinessError(
      "Some new rule",
      422,
      {},
      { code: "NEW_RULE", path: "/api/v1/x" },
    ),
    { fields: { secret: "value-123" } },
  );

  expect(error).toBeInstanceOf(ActionRefused);
  expect(error).toMatchObject({
    apiCode: "NEW_RULE",
    apiMessage: "Some new rule",
  });
  expect(captureMessage).toHaveBeenCalledTimes(1);
  expect(captureMessage).toHaveBeenCalledWith(
    expect.any(String),
    {
      apiCode: "NEW_RULE",
      apiMessage: "Some new rule",
      datasource: mocks.context.datasource,
      path: "/api/v1/x",
      status: 422,
    },
    "warning",
  );
  expect(
    JSON.stringify((captureMessage as jest.Mock).mock.calls),
  ).not.toContain("value-123");
});

it("SHOULD turn an unknown 422 without a code into ActionRefused with no code", () => {
  const error = setupThrowable(new ApiBusinessError("Nope", 422));

  expect(error).toBeInstanceOf(ActionRefused);
  expect(error).toHaveProperty("apiCode", null);
});

it("SHOULD keep an unknown 422 of a GET generic AND unreported (fix 18)", () => {
  const error = setupThrowable(
    new ApiBusinessError("Some new rule", 422, {}, {}, "GET"),
  );
  const write = setupThrowable(
    new ApiBusinessError("Some new rule", 422, {}, {}, "POST"),
  );

  expect(error).toBeInstanceOf(GenericError);
  expect(write).toBeInstanceOf(ActionRefused);
  expect(captureMessage).toHaveBeenCalledTimes(1);
});

it("SHOULD NOT report a mapped 422 or the archived family", () => {
  const mapped = setupThrowable(new ApiBusinessError("Rule", 422), {
    unprocessable: () => new mocks.TestConflict(),
  });
  const archived = setupThrowable(
    new ApiBusinessError("Family is archived", 422),
  );

  expect(mapped).toBeInstanceOf(mocks.TestConflict);
  expect(archived).toBeInstanceOf(FamilyArchived);
  expect(captureMessage).not.toHaveBeenCalled();
});

it("SHOULD keep 500 and network failures generic AND unreported", () => {
  expect(setupThrowable(new ApiBusinessError("boom", 500))).toBeInstanceOf(
    GenericError,
  );
  expect(setupThrowable(new Error("network"))).toBeInstanceOf(GenericError);
  expect(captureMessage).not.toHaveBeenCalled();
});

it("SHOULD map a 422 SERIES_MANAGED_BY_ROUTINE to SeriesManagedByRoutine with the ids (spec 188)", () => {
  const error = setupThrowable(
    new ApiBusinessError(
      "managed",
      422,
      {},
      { code: "SERIES_MANAGED_BY_ROUTINE", routineId: "r-1", taskId: "t-1" },
      "PATCH",
    ),
  );

  expect(error).toBeInstanceOf(SeriesManagedByRoutine);
  expect(error).toMatchObject({ routineId: "r-1", taskId: "t-1" });
  expect(captureMessage).not.toHaveBeenCalled();
});
