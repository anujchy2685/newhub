import { useQuery } from "@tanstack/react-query";
import type { ActivityRecord } from "../types";
import { API_STALE_TIME, useBackendActor } from "./client";

export const ACTIVITY_KEY = ["activity"] as const;

const MOCK_ACTIVITY: ActivityRecord[] = [
  {
    id: 1n,
    action: 'Lead "Olivia Martin" status updated to "Contacted"',
    entityType: { lead: null },
    entityId: 1n,
    userId: { toString: () => "principal-2" } as never,
    timestamp: BigInt(Date.now() - 5 * 60000) * 1000000n,
  },
  {
    id: 2n,
    action: 'New Contact "David Chen" added',
    entityType: { contact: null },
    entityId: 2n,
    userId: { toString: () => "principal-1" } as never,
    timestamp: BigInt(Date.now() - 15 * 60000) * 1000000n,
  },
  {
    id: 3n,
    action: 'Task "Follow-up with Liam O\'Donnell" completed',
    entityType: { task: null },
    entityId: 1n,
    userId: { toString: () => "principal-1" } as never,
    timestamp: BigInt(Date.now() - 22 * 60000) * 1000000n,
  },
  {
    id: 4n,
    action: 'Lead "Sophia Williams" assigned to Alex T.',
    entityType: { lead: null },
    entityId: 3n,
    userId: { toString: () => "principal-1" } as never,
    timestamp: BigInt(Date.now() - 40 * 60000) * 1000000n,
  },
  {
    id: 5n,
    action: 'Contact "Nina Patel" notes updated',
    entityType: { contact: null },
    entityId: 4n,
    userId: { toString: () => "principal-1" } as never,
    timestamp: BigInt(Date.now() - 65 * 60000) * 1000000n,
  },
];

export function useRecentActivity(limit = 10) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<ActivityRecord[]>({
    queryKey: [...ACTIVITY_KEY, limit],
    queryFn: async () => {
      if (!actor) return MOCK_ACTIVITY.slice(0, limit);
      return MOCK_ACTIVITY.slice(0, limit);
    },
    enabled: !isFetching,
    staleTime: API_STALE_TIME,
  });
}
