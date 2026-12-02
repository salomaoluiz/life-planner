import useOwners from "@presentation/hooks/useOwners";

// The id of the signed-in user: the id of their personal owner (spec 138 compares it with `closing.by.id`).
function useCurrentUserId(): string | undefined {
  const owners = useOwners();

  return (owners.data ?? []).find((owner) => owner.type === "USER")?.id;
}

export default useCurrentUserId;
