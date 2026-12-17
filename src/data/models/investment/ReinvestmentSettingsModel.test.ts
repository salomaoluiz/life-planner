import ReinvestmentSettingsModel from "./ReinvestmentSettingsModel";

it("SHOULD map the settings AND this month's preview", () => {
  const settings = ReinvestmentSettingsModel.fromJSON({
    accountId: "acc-1",
    categoryId: "cat-1",
    enabled: true,
    owner: "USER",
    ownerId: "owner-1",
    preview: {
      amountCents: 30000,
      missingFxCount: 1,
      month: "2026-12",
      receivedCents: 28430,
    },
  });

  expect(settings).toMatchObject({
    accountId: "acc-1",
    categoryId: "cat-1",
    enabled: true,
    owner: "USER",
    ownerId: "owner-1",
    preview: {
      amountCents: 30000,
      missingFxCount: 1,
      month: "2026-12",
      receivedCents: 28430,
    },
  });
});

it("SHOULD default the nulls, the switch AND a missing preview", () => {
  const settings = ReinvestmentSettingsModel.fromJSON({ ownerId: "owner-1" });

  expect(settings).toMatchObject({
    accountId: null,
    categoryId: null,
    enabled: false,
    preview: {
      amountCents: 0,
      missingFxCount: 0,
      month: "",
      receivedCents: 0,
    },
  });
});
