import {
  ChecklistApplyResult,
  ChecklistGroup,
  ChecklistItem,
  ChecklistLookups,
  ChecklistPreset,
  ChecklistPresetKey,
  ChecklistState,
  ChecklistTemplate,
  ChecklistTemplateItem,
  ChecklistTemplateRead,
  ChecklistTemplatesResult,
  TripChecklist,
} from "@domain/entities/travel/TripChecklistEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

type Json = Record<string, unknown>;

// Spec 155 section 7: absent optional fields are omitted by the API (spec 079 style).
class TripChecklistModel {
  static toApply(data: Json): ChecklistApplyResult {
    return {
      created: (data.created as number) ?? 0,
      items: TripChecklistModel.toItems(data.items),
      lookups: TripChecklistModel.toLookups(data.lookups as Json),
      skipped: (data.skipped as number) ?? 0,
    };
  }

  static toChecklist(data: Json): TripChecklist {
    const counts = (data.counts as Json) ?? {};

    return {
      canWrite: data.canWrite !== false,
      counts: {
        done: (counts.done as number) ?? 0,
        dueSoon: (counts.dueSoon as number) ?? 0,
        late: (counts.late as number) ?? 0,
        noDeadline: (counts.noDeadline as number) ?? 0,
        total: (counts.total as number) ?? 0,
      },
      items: TripChecklistModel.toItems(data.items),
      lookups: data.lookups
        ? TripChecklistModel.toLookups(data.lookups as Json)
        : undefined,
      nextDue: text(data.nextDue),
      suggestedPreset:
        data.suggestedPreset === "INTERNATIONAL" ? "INTERNATIONAL" : "DOMESTIC",
    };
  }

  static toItem(data: Json): ChecklistItem {
    return {
      daysBefore: data.daysBefore as number | undefined,
      doneAt: text(data.doneAt),
      doneBy: text(data.doneBy),
      dueDate: text(data.dueDate),
      group: data.group as ChecklistGroup,
      id: data.id as string,
      notes: text(data.notes),
      state: data.state as ChecklistState,
      title: data.title as string,
      travelerId: text(data.travelerId),
    };
  }

  static toItems(data: unknown): ChecklistItem[] {
    return ((data as Json[]) ?? []).map((item) =>
      TripChecklistModel.toItem(item),
    );
  }

  static toLookups(data?: Json): ChecklistLookups {
    return {
      travelers: ((data?.travelers as Json[]) ?? []).map((item) => ({
        id: item.id as string,
        kind: item.kind === "MEMBER" ? "MEMBER" : "GUEST",
        name: item.name as string,
      })),
      users: ((data?.users as Json[]) ?? []).map((item) => ({
        id: item.id as string,
        name: item.name as string,
      })),
    };
  }

  static toTemplate(data: Json): ChecklistTemplate {
    return {
      id: data.id as string,
      items: TripChecklistModel.toTemplateItems(data.items),
      name: data.name as string,
      ownerId: data.ownerId as string,
      ownerType: data.ownerType as OwnerType,
    };
  }

  static toTemplateItems(data: unknown): ChecklistTemplateItem[] {
    return ((data as Json[]) ?? []).map((item) => ({
      daysBefore: item.daysBefore as number | undefined,
      group: item.group as ChecklistGroup,
      notes: text(item.notes),
      perTraveler: item.perTraveler === true,
      title: item.title as string,
    }));
  }

  static toTemplateRead(data: Json): ChecklistTemplateRead {
    return {
      canWrite: data.canWrite !== false,
      template: TripChecklistModel.toTemplate(data.template as Json),
    };
  }

  static toTemplates(data: Json): ChecklistTemplatesResult {
    return {
      items: ((data.items as Json[]) ?? []).map((item) => ({
        canWrite: item.canWrite !== false,
        id: item.id as string,
        itemCount: (item.itemCount as number) ?? 0,
        name: item.name as string,
        ownerId: item.ownerId as string,
        ownerType: item.ownerType as OwnerType,
      })),
      presets: ((data.presets as Json[]) ?? []).map(
        (preset): ChecklistPreset => ({
          items: TripChecklistModel.toTemplateItems(preset.items),
          key: preset.key as ChecklistPresetKey,
          name: preset.name as string,
        }),
      ),
    };
  }
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}

export default TripChecklistModel;
