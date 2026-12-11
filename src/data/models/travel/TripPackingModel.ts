import {
  PackingApplyResult,
  PackingItem,
  PackingLookups,
  PackingPreset,
  PackingPresetKey,
  PackingQuantityMode,
  PackingTemplate,
  PackingTemplateItem,
  PackingTemplateRead,
  PackingTemplatesResult,
  TripPacking,
} from "@domain/entities/travel/TripPackingEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

type Json = Record<string, unknown>;

// Spec 156 section 7: absent optional fields are omitted by the API (spec 079 style).
class TripPackingModel {
  static toApply(data: Json): PackingApplyResult {
    return {
      created: (data.created as number) ?? 0,
      items: TripPackingModel.toItems(data.items),
      lookups: TripPackingModel.toLookups(data.lookups as Json),
      skipped: (data.skipped as number) ?? 0,
    };
  }

  static toItem(data: Json): PackingItem {
    return {
      category: data.category as string,
      categoryKey: data.categoryKey as string,
      effectiveQuantity: data.effectiveQuantity as number | undefined,
      id: data.id as string,
      name: data.name as string,
      notes: text(data.notes),
      packedAt: text(data.packedAt),
      packedBy: text(data.packedBy),
      quantity: data.quantity as number | undefined,
      quantityMax: data.quantityMax as number | undefined,
      quantityMode: data.quantityMode as PackingQuantityMode,
      toBuy: data.toBuy === true,
      travelerId: text(data.travelerId),
    };
  }

  static toItems(data: unknown): PackingItem[] {
    return ((data as Json[]) ?? []).map((item) =>
      TripPackingModel.toItem(item),
    );
  }

  static toLookups(data?: Json): PackingLookups {
    return {
      travelers: ((data?.travelers as Json[]) ?? []).map((item) => ({
        id: item.id as string,
        isMe: item.isMe === true,
        kind: item.kind === "MEMBER" ? "MEMBER" : "GUEST",
        name: item.name as string,
      })),
      users: ((data?.users as Json[]) ?? []).map((item) => ({
        id: item.id as string,
        name: item.name as string,
      })),
    };
  }

  static toPacking(data: Json): TripPacking {
    const counts = (data.counts as Json) ?? {};

    return {
      canWrite: data.canWrite !== false,
      categories: ((data.categories as Json[]) ?? []).map((item) => ({
        key: item.key as string,
        name: item.name as string,
        packed: (item.packed as number) ?? 0,
        preset: text(item.preset),
        total: (item.total as number) ?? 0,
      })),
      counts: {
        packed: (counts.packed as number) ?? 0,
        toBuy: (counts.toBuy as number) ?? 0,
        total: (counts.total as number) ?? 0,
      },
      items: data.items ? TripPackingModel.toItems(data.items) : undefined,
      lookups: data.lookups
        ? TripPackingModel.toLookups(data.lookups as Json)
        : undefined,
      tripDays: (data.tripDays as number) ?? 1,
    };
  }

  static toTemplate(data: Json): PackingTemplate {
    return {
      id: data.id as string,
      items: TripPackingModel.toTemplateItems(data.items),
      name: data.name as string,
      ownerId: data.ownerId as string,
      ownerType: data.ownerType as OwnerType,
    };
  }

  static toTemplateItems(data: unknown): PackingTemplateItem[] {
    return ((data as Json[]) ?? []).map((item) => ({
      category: item.category as string,
      name: item.name as string,
      notes: text(item.notes),
      perTraveler: item.perTraveler === true,
      quantity: item.quantity as number | undefined,
      quantityMax: item.quantityMax as number | undefined,
      quantityMode: (item.quantityMode as PackingQuantityMode) ?? "NONE",
    }));
  }

  static toTemplateRead(data: Json): PackingTemplateRead {
    return {
      canWrite: data.canWrite !== false,
      template: TripPackingModel.toTemplate(data.template as Json),
    };
  }

  static toTemplates(data: Json): PackingTemplatesResult {
    return {
      items: ((data.items as Json[]) ?? []).map((item) => ({
        canWrite: item.canWrite !== false,
        categoryCount: (item.categoryCount as number) ?? 0,
        id: item.id as string,
        itemCount: (item.itemCount as number) ?? 0,
        name: item.name as string,
        ownerId: item.ownerId as string,
        ownerType: item.ownerType as OwnerType,
      })),
      presets: ((data.presets as Json[]) ?? []).map(
        (preset): PackingPreset => ({
          items: TripPackingModel.toTemplateItems(preset.items),
          key: preset.key as PackingPresetKey,
          name: preset.name as string,
        }),
      ),
    };
  }
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}

export default TripPackingModel;
