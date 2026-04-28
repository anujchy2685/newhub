import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Lead, LeadFilter } from "../types";
import { API_STALE_TIME, useBackendActor } from "./client";

export const LEADS_KEY = ["leads"] as const;

// Mock data for UI development (backend stubs are empty)
const MOCK_LEADS: Lead[] = [
  {
    id: 1n,
    name: "Olivia Martin",
    email: "olivia@techcorp.com",
    phone: "+1 555-0101",
    company: "TechCorp Solutions",
    status: { contacted: null },
    stage: "Discovery",
    owner: { toString: () => "principal-1" } as never,
    notes: "Interested in enterprise plan",
    createdAt: BigInt(Date.now() - 5 * 86400000) * 1000000n,
    updatedAt: BigInt(Date.now() - 1 * 86400000) * 1000000n,
  },
  {
    id: 2n,
    name: "David Chen",
    email: "david@innovate.io",
    phone: "+1 555-0102",
    company: "Innovate.io",
    status: { qualified: null },
    stage: "Proposal",
    owner: { toString: () => "principal-1" } as never,
    notes: "Demo scheduled for next week",
    createdAt: BigInt(Date.now() - 10 * 86400000) * 1000000n,
    updatedAt: BigInt(Date.now() - 2 * 86400000) * 1000000n,
  },
  {
    id: 3n,
    name: "Sophia Williams",
    email: "sophia@nexuslabs.com",
    phone: "+1 555-0103",
    company: "Nexus Labs",
    status: { new_: null },
    stage: "Awareness",
    owner: { toString: () => "principal-2" } as never,
    notes: "Referred by existing client",
    createdAt: BigInt(Date.now() - 2 * 86400000) * 1000000n,
    updatedAt: BigInt(Date.now()) * 1000000n,
  },
  {
    id: 4n,
    name: "James Rivera",
    email: "james@cloudbase.dev",
    phone: "+1 555-0104",
    company: "CloudBase Dev",
    status: { negotiating: null },
    stage: "Negotiation",
    owner: { toString: () => "principal-1" } as never,
    notes: "Reviewing contract terms",
    createdAt: BigInt(Date.now() - 15 * 86400000) * 1000000n,
    updatedAt: BigInt(Date.now() - 1 * 86400000) * 1000000n,
  },
  {
    id: 5n,
    name: "Emma Johnson",
    email: "emma@scaleit.com",
    phone: "+1 555-0105",
    company: "ScaleIt Inc",
    status: { closedWon: null },
    stage: "Closed",
    owner: { toString: () => "principal-2" } as never,
    notes: "Signed 12-month contract",
    createdAt: BigInt(Date.now() - 30 * 86400000) * 1000000n,
    updatedAt: BigInt(Date.now() - 5 * 86400000) * 1000000n,
  },
];

export function useLeads(filter?: LeadFilter) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Lead[]>({
    queryKey: [...LEADS_KEY, filter],
    queryFn: async () => {
      if (!actor) return MOCK_LEADS;
      // When backend has leads, call actor.getLeads(filter)
      return MOCK_LEADS;
    },
    enabled: !isFetching,
    staleTime: API_STALE_TIME,
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  const { actor } = useBackendActor();
  return useMutation({
    mutationFn: async (lead: Omit<Lead, "id" | "createdAt" | "updatedAt">) => {
      if (!actor) throw new Error("Not connected");
      // await actor.createLead(lead);
      return lead;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEADS_KEY });
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();
  const { actor } = useBackendActor();
  return useMutation({
    mutationFn: async (lead: Lead) => {
      if (!actor) throw new Error("Not connected");
      // await actor.updateLead(lead);
      return lead;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEADS_KEY });
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();
  const { actor } = useBackendActor();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      // await actor.deleteLead(id);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEADS_KEY });
    },
  });
}
