import { act, renderHook } from "@tests";

import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import { checklistTemplatesFixture } from "../../mocks/fixtures";
import useChecklistTemplatesViewModel from "./useChecklistTemplatesViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Travel/hooks/invalidateTravel");
jest.mock("@application/useCases", () => ({
  useCases: {
    createChecklistTemplateUseCase: {
      execute: jest.fn(),
      uniqueName: "create",
    },
    deleteChecklistTemplateUseCase: {
      execute: jest.fn(),
      uniqueName: "delete",
    },
    getChecklistTemplatesUseCase: { execute: jest.fn() },
    getChecklistTemplateUseCase: { execute: jest.fn() },
    updateChecklistTemplateUseCase: {
      execute: jest.fn(),
      uniqueName: "update",
    },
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

  return renderHook(() => useChecklistTemplatesViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  templates.reset().withData(checklistTemplatesFixture());
  owners.reset().withData([{ id: "u-1", name: "Me", type: "USER" }]);
  create.reset();
  update.reset();
  remove.reset();
  jest.mocked(useCases.getChecklistTemplateUseCase.execute).mockResolvedValue({
    canWrite: true,
    template: {
      id: "tp-1",
      items: [
        {
          daysBefore: 7,
          group: "MONEY" as never,
          perTraveler: true,
          title: "Bank",
        },
      ],
      name: "Europe",
      ownerId: "u-1",
      ownerType: "USER" as never,
    },
  });
});

describe("useChecklistTemplatesViewModel (spec 155 FR 20)", () => {
  it("SHOULD open a blank editor for a new template AND refuse to save it empty", () => {
    const { result } = setup();

    act(() => result.current.onNew());
    expect(result.current.selectedIsNew).toBe(true);
    expect(result.current.items).toHaveLength(1);

    act(() => result.current.onSave());

    expect(result.current.nameError).toBe(true);
    expect(result.current.itemsError).toBe(true);
    expect(create.value.mutate).not.toHaveBeenCalled();
  });
  it("SHOULD create with the owner, the name AND the filled items", () => {
    const { result } = setup();

    act(() => result.current.onNew());
    act(() => result.current.onNameChange(" Europe "));
    act(() =>
      result.current.onItemChange(result.current.items[0].key, {
        days: "7",
        perTraveler: true,
        title: " Bank ",
      }),
    );
    act(() => result.current.onAddItem());
    act(() => result.current.onSave());

    expect(create.value.mutate).toHaveBeenCalledWith({
      items: [
        { daysBefore: 7, group: "OTHER", perTraveler: true, title: "Bank" },
      ],
      name: "Europe",
      ownerId: "u-1",
      ownerType: "USER",
    });
  });
  it("SHOULD load a template, change it AND update it", async () => {
    const { result } = setup();

    await act(async () => result.current.onSelect("tp-1"));
    expect(result.current.name).toBe("Europe");
    expect(result.current.isEditing).toBe(true);
    expect(result.current.items[0]).toMatchObject({
      days: "7",
      perTraveler: true,
      title: "Bank",
    });

    act(() => result.current.onItemRemove(result.current.items[0].key));
    act(() => result.current.onAddItem());
    act(() =>
      result.current.onItemChange(result.current.items[0].key, {
        title: "Keys",
      }),
    );
    act(() => result.current.onSave());

    expect(update.value.mutate).toHaveBeenCalledWith({
      id: "tp-1",
      items: [
        {
          daysBefore: undefined,
          group: "OTHER",
          perTraveler: false,
          title: "Keys",
        },
      ],
      name: "Europe",
    });
  });
  it("SHOULD delete after the confirmation", async () => {
    const { result } = setup();

    await act(async () => result.current.onSelect("tp-1"));
    act(() => result.current.onDeleteRequest());
    expect(result.current.confirmDelete).toBe(true);
    act(() => result.current.onDeleteConfirm());

    expect(remove.value.mutate).toHaveBeenCalledWith("tp-1");
    act(() => result.current.onDeleteCancel());
    expect(result.current.confirmDelete).toBe(false);
  });
  it("SHOULD read the lists again AND close the editor WHEN it was created or deleted", () => {
    create.value.status = "success";
    const { result } = setup();

    expect(invalidateTravel).toHaveBeenCalled();
    expect(result.current.selected).toBeUndefined();
  });
  it("SHOULD map the failures AND say the list failed to load", () => {
    create.value.error = new TripRefused(
      "CHECKLIST_TEMPLATE_NAME_IN_USE",
    ) as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistTemplate.nameInUse",
    );

    create.value.error = new TripRefused("OTHER") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistTemplate.error",
    );

    create.value.error = new Error("x") as never;
    expect(setup().result.current.failureKey).toBe(
      "travel.checklistTemplate.error",
    );

    templates.reset().withError();
    expect(setup().result.current.queryFailed).toBe(true);
  });
});
