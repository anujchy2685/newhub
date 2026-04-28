import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import type { UserProfile } from "../types";
import { API_STALE_TIME, useBackendActor } from "./client";

export const USER_PROFILE_KEY = ["userProfile"] as const;

export function useCurrentUserProfile() {
  const { actor, isFetching } = useBackendActor();
  const { isAuthenticated } = useInternetIdentity();

  return useQuery<UserProfile | null>({
    queryKey: USER_PROFILE_KEY,
    queryFn: async () => {
      if (!actor) return null;
      // When backend has user profiles: return actor.getCallerUserProfile()
      return {
        id: { toString: () => "principal-1" } as never,
        name: "Alex Thompson",
        email: "alex@nexuscrm.io",
        role: { user: null },
        joinDate: BigInt(Date.now() - 90 * 86400000) * 1000000n,
      };
    },
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: API_STALE_TIME,
  });
}
