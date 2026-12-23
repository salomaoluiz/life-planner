import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import { FamilyMemberStatus } from "@domain/entities/familyMember/FamilyMemberEnums";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";

export interface RoutineMember {
  isSelf: boolean;
  name: string;
  photoUrl?: string;
  userId: string;
}

// Spec 173 FR 12: the people a task can be assigned to. A personal routine has only the user; a family routine has
// the accepted members (no pending invite), the user first. Names are not in the routine payload: they come from the
// family members the app already loads.
function useRoutineMembers(ownerType?: OwnerType, ownerId?: string) {
  const profile = useUser().data?.profile;
  const selfId = profile?.id ?? "";
  const selfName = profile?.name ?? "";
  const isFamily = ownerType === OwnerType.FAMILY && !!ownerId;
  const query = useQuery({
    cacheKey: [useCases.getFamilyMembersUseCase.uniqueName, ownerId ?? ""],
    enabled: isFamily,
    fetch: async () =>
      useCases.getFamilyMembersUseCase.execute(ownerId as string),
  });
  const self: RoutineMember = {
    isSelf: true,
    name: selfName,
    userId: selfId,
  };

  if (!isFamily) {
    return { isLoading: false, members: selfId ? [self] : [] };
  }

  const others = (query.data ?? [])
    .filter(
      (member) =>
        member.status === FamilyMemberStatus.JOINED &&
        !!member.userId &&
        member.userId !== selfId,
    )
    .map(
      (member): RoutineMember => ({
        isSelf: false,
        name: member.name ?? member.email,
        photoUrl: member.photoUrl,
        userId: member.userId as string,
      }),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    isLoading: query.isFetching && !query.data,
    members: selfId ? [self, ...others] : others,
  };
}

export default useRoutineMembers;
