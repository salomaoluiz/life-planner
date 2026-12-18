import { BusinessError, GenericError } from "@domain/entities/errors";
import { useReactQueries } from "@infrastructure/fetcher/reactQuery";
import { QueryItemResponse, UseQueries } from "@infrastructure/fetcher/types";
import { addBreadcrumb } from "@infrastructure/monitoring";

// Spec 165: several queries keyed one by one (one per owner) in a single hook call, with the same defaults and
// error wrapping as `useQuery`.
function useQueries<Response>(
  props: Parameters<UseQueries<Response>>[0],
): QueryItemResponse<Response>[] {
  const results = useReactQueries({
    queries: props.queries.map((query) => ({
      networkMode: props.networkMode ?? "offlineFirst",
      queryFn: query.fetch,
      queryKey: query.cacheKey,
      ...(query.enabled === undefined ? {} : { enabled: query.enabled }),
    })),
  });

  return results.map((result, index) => {
    const { data, error, isFetching, refetch, status } = result;
    const cacheKey = props.queries[index]?.cacheKey ?? [];

    function getError(): BusinessError | GenericError | null {
      if (!error) {
        return null;
      }

      if (error instanceof BusinessError) {
        error.addContext({
          cacheString: cacheKey.join("-"),
        });

        return error;
      }

      const genericError = new GenericError();
      genericError.message =
        (error as { message?: string }).message ?? "Without error message";
      genericError.addContext({
        ...((error as { context?: Record<string, unknown> }).context ?? {}),
        cacheString: cacheKey.join("-"),
      });

      addBreadcrumb({
        category: "query",
        data: { cacheString: cacheKey.join("-"), code: genericError.code },
        level: "error",
        message: `query failed`,
      });

      throw genericError;
    }

    // Joins a fetch that is already running instead of cancelling it and sending the same request again.
    async function refetchQuery(options?: { throwOnError?: boolean }) {
      await refetch({ cancelRefetch: false, ...options });
    }

    return {
      cacheKey,
      data: data as Response | undefined,
      error: getError(),
      isFetching,
      refetch: refetchQuery,
      status,
    };
  });
}

export default useQueries;
