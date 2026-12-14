import TripNoticeModel from "./TripNoticeModel";

describe("TripNoticeModel", () => {
  it("SHOULD map the notices with the types on by default", () => {
    const notices = TripNoticeModel.toNotices({
      muted: true,
      timeZone: "America/Sao_Paulo",
      types: { TRAVEL_BUDGET: false },
      upcoming: [
        {
          anticipated: true,
          bookingId: "b1",
          event: "END",
          eventLocal: "2027-02-16T06:30",
          fireAtLocal: "2027-02-15T21:55",
          offsetKey: "CAR_RETURN_2H",
          subtitle: "Antecipado",
          title: "Devolução",
        },
      ],
    });

    expect(notices.muted).toBe(true);
    expect(notices.types).toEqual({
      TRAVEL_BOOKING: true,
      TRAVEL_BUDGET: false,
      TRAVEL_DAY_EXPENSES: true,
      TRAVEL_PREPARATION: true,
      TRAVEL_STATUS: true,
    });
    expect(notices.upcoming[0]).toMatchObject({
      anticipated: true,
      event: "END",
    });
  });

  it("SHOULD survive an empty answer", () => {
    expect(TripNoticeModel.toNotices({})).toMatchObject({
      muted: false,
      timeZone: "",
      upcoming: [],
    });
    expect(TripNoticeModel.toUpcoming({}).event).toBe("START");
  });
});
