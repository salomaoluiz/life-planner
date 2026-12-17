import OwnerDTO from "@application/dto/user/OwnerDTO";
import ApiTokenEntity, {
  ApiTokenScope,
  ApiTokenState,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import TokenUIModel, { formatDate, formatDateTime } from "./TokenUIModel";

const owners = [
  new OwnerDTO({ id: "user-id", name: "Test User", type: OwnerType.USER }),
  new OwnerDTO({ id: "family-1", name: "Silva", type: OwnerType.FAMILY }),
];

function iso(date: Date) {
  return date.toISOString();
}

function model(
  overrides: Partial<ConstructorParameters<typeof ApiTokenEntity>[0]> = {},
) {
  return new TokenUIModel(token(overrides), {
    languageTag: "en-US",
    owners,
  });
}

function token(
  overrides: Partial<ConstructorParameters<typeof ApiTokenEntity>[0]> = {},
) {
  return new ApiTokenEntity({
    createdAt: iso(new Date(2026, 11, 10, 12)),
    expiresAt: iso(new Date(2027, 11, 10, 12)),
    id: "token-1",
    lastUsedAt: iso(new Date(2026, 11, 16, 14, 2)),
    name: "iPhone Carteira",
    owner: OwnerType.USER,
    ownerId: "user-id",
    ownerName: "Test User",
    prefix: "9fQx",
    scope: ApiTokenScope.FINANCE_INBOX_CREATE,
    state: ApiTokenState.ACTIVE,
    ...overrides,
  });
}

it("SHOULD map an active token to the card fields", () => {
  const item = model();

  expect(item.id).toBe("token-1");
  expect(item.name).toBe("iPhone Carteira");
  expect(item.prefixText).toBe("lpt_9fQx…");
  expect(item.scopeLabelKey).toBe(
    "configurations.integrations.scope.FINANCE_INBOX_CREATE",
  );
  expect(item.ownerText).toBe("Test User");
  expect(item.ownerKey).toBeUndefined();
  expect(item.stateLabelKey).toBe("configurations.integrations.state.ACTIVE");
  expect(item.stateTone).toBe("income");
  expect(item.lastUsedText).toContain("Dec 16, 2026");
  expect(item.expiresAtText).toContain("Dec 10, 2027");
  expect(item.expiryLabelKey).toBe(
    "configurations.integrations.expiryOption.YEAR_1",
  );
  expect(item.noAccessReasonKey).toBeUndefined();
  expect(item.value.id).toBe("token-1");
});

it("SHOULD use the 90 day label for a 90-day expiry", () => {
  const item = model({
    expiresAt: iso(new Date(2027, 2, 10, 12)),
  });

  expect(item.expiryLabelKey).toBe(
    "configurations.integrations.expiryOption.DAYS_90",
  );
});

it("SHOULD show Never WHEN there is no expiry and no last use", () => {
  const item = model({ expiresAt: null, lastUsedAt: null });

  expect(item.expiresAtText).toBeUndefined();
  expect(item.expiryLabelKey).toBeUndefined();
  expect(item.lastUsedText).toBeUndefined();
});

it.each([
  [
    ApiTokenState.EXPIRED,
    "configurations.integrations.state.EXPIRED",
    "neutral",
  ],
  [
    ApiTokenState.NO_ACCESS,
    "configurations.integrations.state.NO_ACCESS",
    "warning",
  ],
  [
    ApiTokenState.REVOKED,
    "configurations.integrations.state.REVOKED",
    "expense",
  ],
] as const)("SHOULD map %s to its label and tone", (state, key, tone) => {
  const item = model({ state });

  expect(item.stateLabelKey).toBe(key);
  expect(item.stateTone).toBe(tone);
});

it("SHOULD explain No access for a family AND for another owner", () => {
  expect(
    model({
      owner: OwnerType.FAMILY,
      ownerId: "family-gone",
      ownerName: null,
      state: ApiTokenState.NO_ACCESS,
    }).noAccessReasonKey,
  ).toBe("configurations.integrations.noAccessReason");

  expect(
    model({ ownerName: null, state: ApiTokenState.NO_ACCESS })
      .noAccessReasonKey,
  ).toBe("configurations.integrations.noAccessReasonMissing");
});

it("SHOULD fall back to the owner list THEN to the unavailable owner", () => {
  const fromList = model({ ownerName: null });

  expect(fromList.ownerText).toBe("Test User");
  expect(fromList.ownerKey).toBeUndefined();

  const missing = model({
    owner: OwnerType.FAMILY,
    ownerId: "family-gone",
    ownerName: null,
  });

  expect(missing.ownerText).toBeUndefined();
  expect(missing.ownerKey).toBe("configurations.integrations.ownerUnavailable");
});

it("SHOULD return undefined for an unreadable date", () => {
  expect(formatDate("not-a-date", "en-US")).toBeUndefined();
  expect(formatDateTime("not-a-date", "en-US")).toBeUndefined();
});
