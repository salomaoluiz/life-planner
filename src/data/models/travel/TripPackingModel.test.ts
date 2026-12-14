import TripPackingModel from "./TripPackingModel";

const item = {
  category: "Clothes",
  categoryKey: "clothes",
  effectiveQuantity: 7,
  id: "p-1",
  name: "Socks",
  notes: "n",
  packedAt: "2026-12-05T13:10:00.000Z",
  packedBy: "u-9",
  quantity: 1,
  quantityMax: 7,
  quantityMode: "PER_DAY",
  toBuy: true,
  travelerId: "tr-1",
};
const lookups = {
  travelers: [
    { id: "tr-1", isMe: true, kind: "MEMBER", name: "Ana" },
    { id: "tr-2", kind: "GUEST", name: "Pedro" },
  ],
  users: [{ id: "u-9", name: "Maria" }],
};

describe("TripPackingModel", () => {
  it("SHOULD map a packing list with counts, categories, items AND lookups", () => {
    const result = TripPackingModel.toPacking({
      canWrite: true,
      categories: [
        {
          key: "clothes",
          name: "Clothes",
          packed: 1,
          preset: "CLOTHES",
          total: 2,
        },
        { key: "x", name: "X", packed: 0, total: 1 },
      ],
      counts: { packed: 1, toBuy: 1, total: 3 },
      items: [
        item,
        {
          category: "X",
          categoryKey: "x",
          id: "p-2",
          name: "Belt",
          quantityMode: "NONE",
        },
      ],
      lookups,
      tripDays: 15,
    });

    expect(result.counts).toEqual({ packed: 1, toBuy: 1, total: 3 });
    expect(result.categories[0].preset).toBe("CLOTHES");
    expect(result.categories[1].preset).toBeUndefined();
    expect(result.items?.[0]).toMatchObject({
      effectiveQuantity: 7,
      packedBy: "u-9",
      toBuy: true,
      travelerId: "tr-1",
    });
    expect(result.items?.[1]).toMatchObject({ toBuy: false });
    expect(result.items?.[1].notes).toBeUndefined();
    expect(result.lookups?.travelers[0].isMe).toBe(true);
    expect(result.lookups?.travelers[1]).toMatchObject({
      isMe: false,
      kind: "GUEST",
    });
    expect(result.tripDays).toBe(15);
  });
  it("SHOULD default a summary read without items, lookups or counts", () => {
    expect(TripPackingModel.toPacking({ canWrite: false })).toEqual({
      canWrite: false,
      categories: [],
      counts: { packed: 0, toBuy: 0, total: 0 },
      items: undefined,
      lookups: undefined,
      tripDays: 1,
    });
  });
  it("SHOULD map an apply result", () => {
    expect(
      TripPackingModel.toApply({
        created: 3,
        items: [item],
        lookups,
        skipped: 1,
      }),
    ).toMatchObject({ created: 3, items: [{ id: "p-1" }], skipped: 1 });
    expect(TripPackingModel.toApply({})).toMatchObject({
      created: 0,
      items: [],
      skipped: 0,
    });
  });
  it("SHOULD map the preset, the template summaries AND one template", () => {
    const templates = TripPackingModel.toTemplates({
      items: [
        {
          categoryCount: 2,
          id: "t-1",
          itemCount: 4,
          name: "My bag",
          ownerId: "u-1",
          ownerType: "USER",
        },
      ],
      presets: [
        {
          items: [
            {
              category: "Clothes",
              name: "Socks",
              quantity: 4,
              quantityMode: "FIXED",
            },
          ],
          key: "BASIC",
          name: "Basic bag",
        },
      ],
    });

    expect(templates.items[0]).toMatchObject({
      canWrite: true,
      categoryCount: 2,
      itemCount: 4,
    });
    expect(templates.presets[0].items[0]).toMatchObject({
      perTraveler: false,
      quantity: 4,
    });
    expect(TripPackingModel.toTemplates({})).toEqual({
      items: [],
      presets: [],
    });

    const read = TripPackingModel.toTemplateRead({
      canWrite: false,
      template: {
        id: "t-1",
        items: [{ category: "X", name: "x", perTraveler: true }],
        name: "N",
        ownerId: "u-1",
        ownerType: "FAMILY",
      },
    });

    expect(read.canWrite).toBe(false);
    expect(read.template.items[0]).toMatchObject({
      perTraveler: true,
      quantityMode: "NONE",
    });
  });
});
