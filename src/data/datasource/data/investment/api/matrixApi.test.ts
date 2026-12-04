import { ApiBusinessError } from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import investmentApi from "./index";

jest.mock("@infrastructure/api", () => ({
  api: {
    delete: jest.fn(),
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
  },
}));

const group = {
  archivedAt: null,
  assetCount: 4,
  classes: [{ assetClass: "BR_STOCK", isDefault: true }],
  id: "g-1",
  kind: "WEIGHTED",
  name: "Fundamental",
  position: 0,
  questions: [{ hint: null, id: "q-1", position: 0, text: "Q one" }],
  weight: 2,
};
const perGroup = {
  answered: 2,
  blank: 1,
  groupId: "g-1",
  kind: "WEIGHTED",
  name: "Fundamental",
  weight: 2,
  yes: 1,
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("matrixApi", () => {
  it("SHOULD list the groups of an owner with the archived flag AND map them", async () => {
    (api.get as jest.Mock).mockResolvedValue({ items: [group] });

    const result = await investmentApi.getMatrixGroups({
      includeArchived: true,
      ownerId: "o-1",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/investments/analysis-groups?includeArchived=true&ownerId=o-1",
    );
    expect(result[0]).toMatchObject({
      assetCount: 4,
      classes: [{ assetClass: "BR_STOCK", isDefault: true }],
      questions: [{ id: "q-1", text: "Q one" }],
      weight: 2,
    });

    await investmentApi.getMatrixGroups({ ownerId: "o-1" });
    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/investments/analysis-groups?ownerId=o-1",
    );
  });

  it("SHOULD create, update, copy AND import groups", async () => {
    (api.post as jest.Mock).mockResolvedValue(group);
    (api.patch as jest.Mock).mockResolvedValue({
      ...group,
      removedFromAssets: 3,
    });

    await investmentApi.createMatrixGroup({
      applyDefaultToExisting: false,
      classes: [],
      kind: "WEIGHTED",
      name: "A",
      ownerId: "o-1",
      questions: [{ text: "Q" }],
      weight: 1,
    });
    expect(api.post).toHaveBeenCalledWith(
      "/v1/investments/analysis-groups",
      expect.objectContaining({ name: "A", ownerId: "o-1" }),
    );

    const updated = await investmentApi.updateMatrixGroup({
      archived: true,
      id: "g-1",
    });
    expect(api.patch).toHaveBeenCalledWith(
      "/v1/investments/analysis-groups/g-1",
      {
        archived: true,
      },
    );
    expect(updated.removedFromAssets).toBe(3);

    (api.post as jest.Mock).mockResolvedValue({ items: [group, group] });
    expect(
      await investmentApi.copyMatrixGroups({
        applyDefaultsToExisting: false,
        fromOwnerId: "a",
        locale: "en-US",
        toOwnerId: "b",
      }),
    ).toHaveLength(2);
    expect(
      await investmentApi.importMatrixTemplate({
        applyDefaultsToExisting: true,
        keys: ["BRICK_REITS"],
        locale: "pt-BR",
        ownerId: "o-1",
      }),
    ).toHaveLength(2);
    expect(api.post).toHaveBeenLastCalledWith(
      "/v1/investments/analysis-groups/template",
      expect.objectContaining({ keys: ["BRICK_REITS"] }),
    );
  });

  it("SHOULD reorder the groups AND set the groups of an asset", async () => {
    (api.put as jest.Mock).mockResolvedValue(undefined);

    await investmentApi.reorderMatrixGroups({
      ids: ["a", "b"],
      ownerId: "o-1",
    });
    await investmentApi.setAssetAnalysisGroups({
      assetId: "a-1",
      groupIds: ["g-1"],
    });

    expect(api.put).toHaveBeenNthCalledWith(
      1,
      "/v1/investments/analysis-groups/order",
      { ids: ["a", "b"], ownerId: "o-1" },
    );
    expect(api.put).toHaveBeenNthCalledWith(
      2,
      "/v1/investments/assets/a-1/analysis-groups",
      { groupIds: ["g-1"] },
    );
  });

  it("SHOULD read the template in a locale", async () => {
    (api.get as jest.Mock).mockResolvedValue({
      items: [
        {
          classes: [{ assetClass: "BR_REIT", isDefault: true }],
          key: "BRICK_REITS",
          kind: "ELIMINATORY",
          name: "Brick",
          questions: [{ hint: null, text: "Q" }],
          weight: null,
        },
      ],
    });

    const result = await investmentApi.getMatrixTemplate("pt-BR");

    expect(api.get).toHaveBeenCalledWith(
      "/v1/investments/analysis-groups/template?locale=pt-BR",
    );
    expect(result[0]).toMatchObject({ key: "BRICK_REITS", weight: null });
  });

  it("SHOULD read the analysis block, the form AND the history of an asset", async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({
      changes: [
        { after: "YES", before: "NO", groupName: "G", questionText: "Q" },
      ],
      evolution: [{ failed: false, reviewedOn: "2026-06-01", score: 70 }],
      groups: [
        { id: "g-1", kind: "WEIGHTED", linked: true, name: "G", weight: 1 },
      ],
      latest: {
        answered: 2,
        byName: "Ana",
        failed: false,
        failingQuestions: [],
        perGroup: [perGroup],
        previousReviewedOn: null,
        reviewedOn: "2026-06-01",
        reviewId: "r-1",
        score: 70,
        total: 3,
      },
      totalReviews: 4,
    });
    const analysis = await investmentApi.getAssetAnalysis("a-1");

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/investments/assets/a-1/analysis",
    );
    expect(analysis).toMatchObject({
      groups: [{ linked: true }],
      latest: { perGroup: [{ yes: 1 }], score: 70 },
      totalReviews: 4,
    });

    (api.get as jest.Mock).mockResolvedValueOnce({
      groups: [
        {
          id: "g-1",
          kind: "WEIGHTED",
          name: "G",
          questions: [
            { hint: "h", id: "q-1", previousAnswer: "YES", text: "Q" },
          ],
          weight: 1,
        },
      ],
      previous: {
        failed: true,
        perGroup: [perGroup],
        reviewedOn: "2026-06-01",
        reviewId: "r-1",
        score: 0,
      },
    });
    const form = await investmentApi.getAssetAnalysisForm("a-1");

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/investments/assets/a-1/analysis/form",
    );
    expect(form.groups[0]?.questions[0]).toMatchObject({
      previousAnswer: "YES",
    });
    expect(form.previous).toMatchObject({ failed: true, score: 0 });

    (api.get as jest.Mock).mockResolvedValueOnce({
      columns: [
        {
          byName: "Ana",
          failed: false,
          note: null,
          perGroup: [perGroup],
          reviewedOn: "2026-06-01",
          reviewId: "r-1",
          score: 70,
        },
      ],
      nextCursor: "c2",
      rows: [
        { cells: ["1/2"], groupId: "g-1", kind: "GROUP", name: "G" },
        {
          cells: [{ answer: "YES", changed: true }],
          kind: "QUESTION",
          previousTexts: ["Old"],
          questionId: "q-1",
          text: "Q",
        },
      ],
      totalReviews: 6,
    });
    const history = await investmentApi.getAssetAnalysisHistory({
      assetId: "a-1",
      changedOnly: true,
      cursor: "c 1",
      groupId: "g-1",
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/investments/assets/a-1/analysis/history?changedOnly=true&cursor=c%201&groupId=g-1",
    );
    expect(history).toMatchObject({ nextCursor: "c2", totalReviews: 6 });
    expect(history.rows[1]).toMatchObject({
      cells: [{ changed: true }],
      previousTexts: ["Old"],
    });
  });

  it("SHOULD turn a MATRIX_* answer into MatrixRefused", async () => {
    (api.post as jest.Mock).mockRejectedValue(
      new ApiBusinessError(
        "name in use",
        409,
        {},
        { code: "MATRIX_GROUP_NAME_IN_USE" },
      ),
    );

    await expect(
      investmentApi.createMatrixGroup({
        applyDefaultToExisting: false,
        classes: [],
        kind: "WEIGHTED",
        name: "A",
        ownerId: "o-1",
        questions: [],
        weight: 1,
      }),
    ).rejects.toMatchObject({ matrixCode: "MATRIX_GROUP_NAME_IN_USE" });
  });
});
