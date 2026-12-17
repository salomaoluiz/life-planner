import {
  ApiTokenLimit,
  ApiTokenOwnerArchived,
  GenericError,
} from "@domain/entities/errors";

import integrationsErrorKey from "./integrationsErrorKey";

it.each([
  [new ApiTokenLimit(), "configurations.integrations.errors.tokenLimit"],
  [
    new ApiTokenOwnerArchived(),
    "configurations.integrations.errors.ownerArchived",
  ],
  [new GenericError(), "configurations.integrations.errors.generic"],
  [new Error("boom"), "configurations.integrations.errors.generic"],
])("SHOULD map %# to its copy key", (error, key) => {
  expect(integrationsErrorKey(error)).toBe(key);
});
