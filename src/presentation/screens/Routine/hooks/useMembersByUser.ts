import { useMemo } from "react";

import { useCases } from "@application/useCases";
import { FamilyMemberStatus } from "@domain/entities/familyMember/FamilyMemberEnums";
import { useQueries } from "@infrastructure/fetcher";

export interface MemberInfo {
  name: string;
  photoUrl?: string;
}

// Spec 173 FR 21: the names behind the assignee ids of the routines of several families (the API sends ids only).
// The same cache entries `useRoutineMembers` reads, one per family.
function useMembersByUser(familyIds: string[]) {
  const unique = useMemo(() => [...new Set(familyIds)].sort(), [familyIds]);
  const results = useQueries({
    queries: unique.map((familyId) => ({
      cacheKey: [useCases.getFamilyMembersUseCase.uniqueName, familyId],
      fetch: async () => useCases.getFamilyMembersUseCase.execute(familyId),
    })),
  });

  const map = new Map<string, MemberInfo>();

  results.forEach((result) => {
    (result.data ?? []).forEach((member) => {
      if (member.status === FamilyMemberStatus.JOINED && member.userId) {
        map.set(member.userId, {
          name: member.name ?? member.email,
          photoUrl: member.photoUrl,
        });
      }
    });
  });

  return map;
}

export default useMembersByUser;
