import NotificationModels from "./NotificationModels";

describe("pageFromJSON", () => {
  it("SHOULD map notices, items and the cursor", () => {
    const page = NotificationModels.pageFromJSON({
      items: [
        {
          createdAt: "2026-11-23T11:00:04.000Z",
          id: "n-1",
          itemCount: 698,
          items: [
            {
              dueDate: "2026-11-23",
              route: "/stock/items/i?lot=l&ownerId=o",
              snapshot: { description: "Iogurte", quantity: 2 },
              state: "DUE_TODAY",
              type: "STOCK_EXPIRING",
            },
          ],
          kind: "SUMMARY",
          localDate: "2026-11-23",
          readAt: null,
          title: "Hoje: 1 avisos",
        },
      ],
      nextCursor: "abc",
    });

    expect(page.nextCursor).toBe("abc");
    expect(page.items[0]).toEqual(
      expect.objectContaining({ id: "n-1", kind: "SUMMARY", readAt: null }),
    );
    expect(page.items[0].items[0].snapshot.description).toBe("Iogurte");
    expect(page.items[0].itemCount).toBe(698);
  });

  it("SHOULD tolerate a missing list AND unknown enums", () => {
    const page = NotificationModels.pageFromJSON({
      items: [{ items: [{ state: "NOPE", type: "NOPE" }], kind: "NOPE" }],
    });

    expect(page.nextCursor).toBeNull();
    expect(page.items[0].kind).toBe("SUMMARY");
    expect(page.items[0].items[0]).toEqual(
      expect.objectContaining({ state: "UPCOMING", type: "STOCK_EXPIRING" }),
    );
    expect(NotificationModels.pageFromJSON({}).items).toEqual([]);
  });
});

describe("preferencesFromJSON", () => {
  it("SHOULD map the preferences with the type switches AND the families", () => {
    const preferences = NotificationModels.preferencesFromJSON({
      billLeadDays: 5,
      families: [{ enabled: false, familyId: "f1", name: "Casa" }],
      locale: "en-US",
      summaryTime: "09:00",
      types: { FINANCE_INVOICE_DUE: false },
    });

    expect(preferences).toEqual(
      expect.objectContaining({
        billLeadDays: 5,
        locale: "en-US",
        summaryTime: "09:00",
      }),
    );
    expect(preferences.types).toEqual({
      FINANCE_BILL_DUE: true,
      FINANCE_INVOICE_DUE: false,
      INVESTMENT_REVIEW_DUE: true,
      MARKET_DATA_SOURCE: true,
      ROUTINE_ALERT: true,
      ROUTINE_COMMENT: true,
      ROUTINE_DAY: true,
      ROUTINE_POINTS: true,
      ROUTINE_REMINDER: true,
      ROUTINE_REPORT: false,
      ROUTINE_SWAP: true,
      STOCK_EXPIRING: true,
      STOCK_OPENED_EXPIRING: true,
      TRAVEL_BOOKING: true,
      TRAVEL_BUDGET: true,
      TRAVEL_CLOSING: true,
      TRAVEL_DAY_EXPENSES: true,
      TRAVEL_FX_ALERT: true,
      TRAVEL_PREPARATION: true,
      TRAVEL_STATUS: true,
    });
    expect(preferences.families).toEqual([
      { enabled: false, familyId: "f1", name: "Casa" },
    ]);
  });

  it("SHOULD fall back to the defaults", () => {
    expect(NotificationModels.preferencesFromJSON({})).toEqual(
      expect.objectContaining({
        billLeadDays: 3,
        locale: "pt-BR",
        quietEnd: "07:00",
        quietStart: "22:00",
        summaryTime: "08:00",
        tickMinutes: 15,
      }),
    );
  });
});

describe("deviceFromJSON", () => {
  it("SHOULD map a device AND fall back for unknown values", () => {
    expect(
      NotificationModels.deviceFromJSON({
        enabled: false,
        id: "d-1",
        lastSeenAt: "2026-11-23T11:00:00.000Z",
        name: "iPhone",
        platform: "IOS",
        provider: "EXPO",
      }),
    ).toEqual({
      enabled: false,
      id: "d-1",
      lastSeenAt: "2026-11-23T11:00:00.000Z",
      name: "iPhone",
      platform: "IOS",
      provider: "EXPO",
    });
    expect(
      NotificationModels.deviceFromJSON({
        hasDeliveries: true,
        id: "d-2",
        lastDeliveredAt: "2026-11-30T11:02:00.000Z",
        provider: "WEB_PUSH",
        unconfirmedSince: null,
      }),
    ).toMatchObject({
      hasDeliveries: true,
      lastDeliveredAt: "2026-11-30T11:02:00.000Z",
      unconfirmedSince: null,
    });
    expect(
      NotificationModels.deviceFromJSON({
        hasDeliveries: false,
        lastDeliveredAt: 5,
        unconfirmedSince: "2026-11-29T08:00:00.000Z",
      }),
    ).toMatchObject({
      hasDeliveries: false,
      lastDeliveredAt: null,
      unconfirmedSince: "2026-11-29T08:00:00.000Z",
    });
    expect(NotificationModels.deviceFromJSON({})).not.toHaveProperty(
      "hasDeliveries",
    );
    expect(NotificationModels.deviceFromJSON({})).toEqual(
      expect.objectContaining({
        enabled: true,
        platform: "WEB",
        provider: "WEB_PUSH",
      }),
    );
  });
});

describe("travel notices (spec 157)", () => {
  it("SHOULD read a REMINDER notice and a travel item with its snapshot", () => {
    const page = NotificationModels.pageFromJSON({
      items: [
        {
          createdAt: "2027-02-10T20:10:00Z",
          id: "n1",
          items: [
            {
              dueDate: "2027-02-10",
              route: "/travel/trip/t1/bookings?bookingId=b1",
              snapshot: {
                code: "ABC",
                description: "TAP 123",
                offsetKey: "FLIGHT_3H",
              },
              state: "DUE_TODAY",
              type: "TRAVEL_BOOKING",
            },
          ],
          kind: "REMINDER",
          localDate: "2027-02-10",
          title: "Voo em 3 horas",
        },
      ],
    });

    expect(page.items[0].kind).toBe("REMINDER");
    expect(page.items[0].items[0]).toMatchObject({
      snapshot: { code: "ABC", offsetKey: "FLIGHT_3H" },
      type: "TRAVEL_BOOKING",
    });
  });
});
