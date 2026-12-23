import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import {
  MatrixAnalysis,
  MatrixAnalysisLatest,
  MatrixAnswer,
  MatrixAssetGroup,
  MatrixClassLink,
  MatrixForm,
  MatrixGroup,
  MatrixGroupResult,
  MatrixHistory,
  MatrixHistoryAnswer,
  MatrixHistoryColumn,
  MatrixHistoryRow,
  MatrixKind,
  MatrixResult,
  MatrixTemplateGroup,
  MatrixUpdateResult,
} from "@domain/entities/investment/MatrixEntities";

type Json = Record<string, unknown>;

// The API shape is the model; only the nullable values are normalized.
class MatrixModel {
  static toAnalysis(data: Json): MatrixAnalysis {
    const latest = data.latest as Json | null;

    return {
      changes: ((data.changes as Json[]) ?? []).map((item) => ({
        after: item.after as string,
        before: item.before as string,
        groupName: item.groupName as string,
        questionText: item.questionText as string,
      })),
      evolution: ((data.evolution as Json[]) ?? []).map((item) => ({
        failed: item.failed === true,
        reviewedOn: item.reviewedOn as string,
        score: nullableNumber(item.score),
      })),
      groups: ((data.groups as Json[]) ?? []).map((item) =>
        MatrixModel.toAssetGroup(item),
      ),
      latest: latest ? MatrixModel.toLatest(latest) : null,
      totalReviews: Number(data.totalReviews),
    };
  }

  static toForm(data: Json): MatrixForm {
    const previous = data.previous as Json | null;

    return {
      groups: ((data.groups as Json[]) ?? []).map((group) => ({
        id: group.id as string,
        kind: group.kind as MatrixKind,
        name: group.name as string,
        questions: ((group.questions as Json[]) ?? []).map((question) => ({
          hint: nullableString(question.hint),
          id: question.id as string,
          previousAnswer: (question.previousAnswer as MatrixAnswer) ?? null,
          text: question.text as string,
        })),
        weight: nullableNumber(group.weight),
      })),
      previous: previous
        ? {
            failed: previous.failed === true,
            perGroup: MatrixModel.toPerGroup(previous.perGroup),
            reviewedOn: previous.reviewedOn as string,
            reviewId: previous.reviewId as string,
            score: nullableNumber(previous.score),
          }
        : null,
    };
  }

  static toGroup(data: Json): MatrixGroup {
    return {
      archivedAt: nullableString(data.archivedAt),
      assetCount: Number(data.assetCount),
      classes: ((data.classes as Json[]) ?? []).map((item) =>
        MatrixModel.toClass(item),
      ),
      id: data.id as string,
      kind: data.kind as MatrixKind,
      name: data.name as string,
      position: Number(data.position),
      questions: ((data.questions as Json[]) ?? []).map((question) => ({
        hint: nullableString(question.hint),
        id: question.id as string,
        position: Number(question.position),
        text: question.text as string,
      })),
      weight: nullableNumber(data.weight),
    };
  }

  static toGroups(data: Json): MatrixGroup[] {
    return ((data.items as Json[]) ?? []).map((item) =>
      MatrixModel.toGroup(item),
    );
  }

  static toHistory(data: Json): MatrixHistory {
    return {
      columns: ((data.columns as Json[]) ?? []).map(
        (column): MatrixHistoryColumn => ({
          byName: column.byName as string,
          failed: column.failed === true,
          note: nullableString(column.note),
          perGroup: MatrixModel.toPerGroup(column.perGroup),
          reviewedOn: column.reviewedOn as string,
          reviewId: column.reviewId as string,
          score: nullableNumber(column.score),
        }),
      ),
      nextCursor: nullableString(data.nextCursor),
      rows: ((data.rows as Json[]) ?? []).map((row) =>
        MatrixModel.toHistoryRow(row),
      ),
      totalReviews: Number(data.totalReviews),
    };
  }

  static toMatrixResult(data: Json | null | undefined): MatrixResult | null {
    if (!data) {
      return null;
    }

    return {
      answered: Number(data.answered),
      failed: data.failed === true,
      perGroup: MatrixModel.toPerGroup(data.perGroup),
      score: nullableNumber(data.score),
      total: Number(data.total),
    };
  }

  static toReviewTag(
    data: Json | null | undefined,
  ): null | { failed: boolean; score: null | number } {
    return data
      ? { failed: data.failed === true, score: nullableNumber(data.score) }
      : null;
  }

  static toTemplate(data: Json): MatrixTemplateGroup[] {
    return ((data.items as Json[]) ?? []).map((item) => ({
      classes: ((item.classes as Json[]) ?? []).map((link) =>
        MatrixModel.toClass(link),
      ),
      key: item.key as string,
      kind: item.kind as MatrixKind,
      name: item.name as string,
      questions: ((item.questions as Json[]) ?? []).map((question) => ({
        hint: nullableString(question.hint),
        text: question.text as string,
      })),
      weight: nullableNumber(item.weight),
    }));
  }

  static toUpdated(data: Json): MatrixUpdateResult {
    return {
      group: MatrixModel.toGroup(data),
      removedFromAssets: Number(data.removedFromAssets ?? 0),
    };
  }

  private static toAssetGroup(data: Json): MatrixAssetGroup {
    return {
      id: data.id as string,
      kind: data.kind as MatrixKind,
      linked: data.linked === true,
      name: data.name as string,
      weight: nullableNumber(data.weight),
    };
  }

  private static toClass(data: Json): MatrixClassLink {
    return {
      assetClass: data.assetClass as InvestmentAssetClass,
      isDefault: data.isDefault === true,
    };
  }

  private static toHistoryRow(row: Json): MatrixHistoryRow {
    if (row.kind === "GROUP") {
      return {
        cells: (row.cells as string[]) ?? [],
        groupId: nullableString(row.groupId),
        kind: "GROUP",
        name: row.name as string,
      };
    }

    return {
      cells: ((row.cells as Json[]) ?? []).map((cell) => ({
        answer: cell.answer as MatrixHistoryAnswer,
        changed: cell.changed === true,
      })),
      kind: "QUESTION",
      previousTexts: (row.previousTexts as string[]) ?? [],
      questionId: nullableString(row.questionId),
      text: row.text as string,
    };
  }

  private static toLatest(data: Json): MatrixAnalysisLatest {
    return {
      answered: Number(data.answered),
      byName: data.byName as string,
      failed: data.failed === true,
      failingQuestions: ((data.failingQuestions as Json[]) ?? []).map(
        (item) => ({
          groupName: item.groupName as string,
          questionText: item.questionText as string,
        }),
      ),
      perGroup: MatrixModel.toPerGroup(data.perGroup),
      previousReviewedOn: nullableString(data.previousReviewedOn),
      reviewedOn: data.reviewedOn as string,
      reviewId: data.reviewId as string,
      score: nullableNumber(data.score),
      total: Number(data.total),
    };
  }

  private static toPerGroup(value: unknown): MatrixGroupResult[] {
    return ((value as Json[]) ?? []).map((item) => ({
      answered: Number(item.answered),
      blank: Number(item.blank),
      groupId: nullableString(item.groupId),
      kind: item.kind as MatrixKind,
      name: item.name as string,
      no: Number(item.no ?? 0),
      unknown: Number(item.unknown ?? 0),
      weight: nullableNumber(item.weight),
      yes: Number(item.yes),
    }));
  }
}

function nullableNumber(value: unknown): null | number {
  return value === null || value === undefined ? null : Number(value);
}
function nullableString(value: unknown): null | string {
  return value === null || value === undefined ? null : (value as string);
}

export default MatrixModel;
