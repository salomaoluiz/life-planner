import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { packingTemplatesFixture } from "../../mocks/fixtures";
import usePackingTemplatesViewModel from "./usePackingTemplatesViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    createPackingTemplateUseCase: { execute: jest.fn(), uniqueName: "create" },
    deletePackingTemplateUseCase: { execute: jest.fn(), uniqueName: "delete" },
    getPackingTemplatesUseCase: { execute: jest.fn() },
    getPackingTemplateUseCase: { execute: jest.fn() },
    updatePackingTemplateUseCase: { execute: jest.fn(), uniqueName: "update" },
  },
}));

const templates = new UseQueryFixture<unknown>();
const owners = new UseQueryFixture<unknown>();
const create = new UseMutationFixture<unknown, unknown>();
const update = new UseMutationFixture<unknown, unknown>();
const remove = new UseMutationFixture<unknown, unknown>();

function setup() {
  jest.mocked(useQuery).mockReturnValue(templates.build() as never);
  jest.mocked(useOwners).mockReturnValue(owners.build() as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      ({ create, delete: remove, update })[
        props.cacheKey[0] as "create"
      ].build()) as never);

  return renderHook(() => usePackingTemplatesViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  templates.reset().withData(packingTemplatesFixture());
  owners.reset().withData([
    { id: "u-1", name: "Me", type: "USER" },
    { id: "f-1", name: "Family", type: "FAMILY" },
  ]);
  create.reset();
  update.reset();
  remove.reset();
  jest.mocked(useCases.getPackingTemplateUseCase.execute).mockResolvedValue({
    canWrite: false,
    template: {
      id: "pt-1",
      items: [
        {
          category: "Clothes",
          name: "Socks",
          perTraveler: true,
          quantity: 1,
          quantityMax: 7,
          quantityMode: "PER_DAY" as never,
        },
        {
          category: "Shoes",
          name: "Boots",
          perTraveler: false,
          quantityMode: "NONE" as never,
        },
      ],
      name: "My bag",
      ownerId: "u-1",
      ownerType: "USER" as never,
    },
  });
});

describe("usePackingTemplatesViewModel (spec 156 FR 25)", () => {
  it("SHOULD list the templates AND have nothing selected at first", () => {
    const { result } = setup();

    expect(result.current.result?.items).toHaveLength(1);
    expect(result.current.selected).toBeUndefined();
    expect(result.current.options).toHaveLength(2);
    expect(result.current.owner).toBe("USER:u-1");
  });
  it("SHOULD load a template into the editor, read only when the server says so", async () => {
    const { result } = setup();

    await act(async () => result.current.onSelect("pt-1"));

    expect(result.current.isEditing).toBe(true);
    expect(result.current.name).toBe("My bag");
    expect(result.current.canWrite).toBe(false);
    expect(result.current.items).toHaveLength(2);
    expect(result.current.items[0]).toMatchObject({
      max: "7",
      mode: "PER_DAY",
      quantity: "1",
    });
    expect(result.current.items[1]).toMatchObject({ max: "", quantity: "" });
  });
  it("SHOULD refuse an empty name AND an empty item list, then create with the owner", () => {
    const { result } = setup();

    act(() => result.current.onNew());
    expect(result.current.selectedIsNew).toBe(true);
    act(() => result.current.onSave());
    expect(result.current.nameError).toBe(true);
    expect(result.current.itemsError).toBe(true);
    expect(create.value.mutate).not.toHaveBeenCalled();

    const key = result.current.items[0].key;

    act(() => result.current.onNameChange(" Beach "));
    act(() => result.current.onOwnerChange("FAMILY:f-1"));
    act(() =>
      result.current.onItemChange(key, {
        category: " Beach ",
        max: "7",
        mode: "PER_DAY" as never,
        name: " Hat ",
        quantity: "1",
      }),
    );
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith({
      items: [
        {
          category: "Beach",
          name: "Hat",
          perTraveler: false,
          quantity: 1,
          quantityMax: 7,
          quantityMode: "PER_DAY",
        },
      ],
      name: "Beach",
      ownerId: "f-1",
      ownerType: "FAMILY",
    });
  });
  it("SHOULD send a fixed quantity without the cap AND none without numbers", () => {
    const { result } = setup();

    act(() => result.current.onNew());
    const key = result.current.items[0].key;

    act(() => result.current.onNameChange("Bag"));
    act(() =>
      result.current.onItemChange(key, {
        category: "A",
        mode: "FIXED" as never,
        name: "X",
        quantity: "3",
      }),
    );
    act(() => result.current.onAddItem());
    const second = result.current.items[1].key;

    act(() =>
      result.current.onItemChange(second, {
        category: "B",
        name: "Y",
        quantity: "9",
      }),
    );
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        items: [
          expect.objectContaining({
            quantity: 3,
            quantityMax: undefined,
            quantityMode: "FIXED",
          }),
          expect.objectContaining({
            quantity: undefined,
            quantityMode: "NONE",
          }),
        ],
      }),
    );

    act(() => result.current.onItemRemove(second));
    expect(result.current.items).toHaveLength(1);
  });
  it("SHOULD update the selected template AND delete it after the confirmation", async () => {
    const { result } = setup();

    await act(async () => result.current.onSelect("pt-1"));
    act(() => result.current.onSave());
    expect(update.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "pt-1" }),
    );

    act(() => result.current.onDeleteRequest());
    expect(result.current.confirmDelete).toBe(true);
    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).toHaveBeenCalledWith("pt-1");
    act(() => result.current.onDeleteCancel());
    expect(result.current.confirmDelete).toBe(false);
  });
  it("SHOULD not delete WHEN a new template is open", () => {
    const { result } = setup();

    act(() => result.current.onNew());
    act(() => result.current.onDeleteConfirm());
    expect(remove.value.mutate).not.toHaveBeenCalled();
  });
  it("SHOULD invalidate AND clear the selection WHEN a create succeeds", () => {
    create.value.status = "success";
    const { result } = setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(result.current.selected).toBeUndefined();
  });
  it("SHOULD map the refusals AND any other failure", () => {
    create.value.error = new TripRefused(
      "PACKING_TEMPLATE_NAME_IN_USE",
    ) as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.packingTemplate.nameInUse",
    );

    create.value.error = new TripRefused("OTHER") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.packingTemplate.error",
    );

    create.value.error = new Error("x") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.packingTemplate.error",
    );
  });
  it("SHOULD report a failed list AND retry", async () => {
    templates.reset().withError();

    const { result } = setup();

    expect(result.current.queryFailed).toBe(true);
    await act(async () => result.current.onRetry());
  });
});
