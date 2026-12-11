import TripChecklistModel from "./TripChecklistModel";

const item = {
  daysBefore: 30,
  doneAt: "2026-12-05T13:10:00.000Z",
  doneBy: "u-9",
  dueDate: "2027-03-13",
  group: "DOCUMENTS",
  id: "i-1",
  notes: "n",
  state: "DONE",
  title: "Passport",
  travelerId: "tr-1",
};
const lookups = {
  travelers: [
    { id: "tr-1", kind: "MEMBER", name: "Ana" },
    { id: "tr-2", kind: "GUEST", name: "Pedro" },
  ],
  users: [{ id: "u-9", name: "Maria" }],
};

describe("TripChecklistModel", () => {
  it("SHOULD map a checklist with counts, items AND lookups", () => {
    const result = TripChecklistModel.toChecklist({
      canWrite: true,
      counts: { done: 1, dueSoon: 2, late: 3, noDeadline: 4, total: 10 },
      items: [
        item,
        { group: "OTHER", id: "i-2", state: "NO_DEADLINE", title: "Keys" },
      ],
      lookups,
      nextDue: "2027-03-13",
      suggestedPreset: "INTERNATIONAL",
    });

    expect(result.counts).toEqual({
      done: 1,
      dueSoon: 2,
      late: 3,
      noDeadline: 4,
      total: 10,
    });
    expect(result.items[0]).toMatchObject({
      doneBy: "u-9",
      travelerId: "tr-1",
    });
    expect(result.items[1].daysBefore).toBeUndefined();
    expect(result.lookups?.travelers[1].kind).toBe("GUEST");
    expect(result.nextDue).toBe("2027-03-13");
    expect(result.suggestedPreset).toBe("INTERNATIONAL");
  });
  it("SHOULD default a summary read without lookups, counts or preset", () => {
    const result = TripChecklistModel.toChecklist({ canWrite: false });

    expect(result).toMatchObject({
      canWrite: false,
      counts: { total: 0 },
      items: [],
      lookups: undefined,
      suggestedPreset: "DOMESTIC",
    });
  });
  it("SHOULD map an apply result", () => {
    expect(
      TripChecklistModel.toApply({
        created: 3,
        items: [item],
        lookups,
        skipped: 1,
      }),
    ).toMatchObject({ created: 3, items: [{ id: "i-1" }], skipped: 1 });
    expect(TripChecklistModel.toApply({})).toMatchObject({
      created: 0,
      skipped: 0,
    });
  });
  it("SHOULD map the presets, the template summaries AND one template", () => {
    const templates = TripChecklistModel.toTemplates({
      items: [
        {
          id: "t-1",
          itemCount: 4,
          name: "Europe",
          ownerId: "u-1",
          ownerType: "USER",
        },
      ],
      presets: [
        {
          items: [
            { daysBefore: 7, group: "MONEY", perTraveler: true, title: "Bank" },
          ],
          key: "HOME",
          name: "Home",
        },
      ],
    });

    expect(templates.items[0]).toMatchObject({ canWrite: true, itemCount: 4 });
    expect(templates.presets[0].items[0]).toMatchObject({ perTraveler: true });
    expect(TripChecklistModel.toTemplates({})).toEqual({
      items: [],
      presets: [],
    });

    const read = TripChecklistModel.toTemplateRead({
      canWrite: false,
      template: {
        id: "t-1",
        items: [{ group: "OTHER", title: "x" }],
        name: "N",
        ownerId: "u-1",
        ownerType: "FAMILY",
      },
    });

    expect(read.canWrite).toBe(false);
    expect(read.template.items[0]).toMatchObject({
      perTraveler: false,
      title: "x",
    });
  });
});
