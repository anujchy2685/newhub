import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Contact } from "../types";
import { API_STALE_TIME, useBackendActor } from "./client";

export const CONTACTS_KEY = ["contacts"] as const;

const MOCK_CONTACTS: Contact[] = [
  {
    id: 1n,
    name: "Liam O'Donnell",
    email: "liam@brightpath.com",
    phone: "+1 555-0201",
    company: "BrightPath Consulting",
    address: "123 Market St, San Francisco, CA",
    notes: "Key decision maker",
    owner: { toString: () => "principal-1" } as never,
    createdAt: BigInt(Date.now() - 20 * 86400000) * 1000000n,
    updatedAt: BigInt(Date.now() - 3 * 86400000) * 1000000n,
  },
  {
    id: 2n,
    name: "Sarah Kim",
    email: "sarah@vertextech.com",
    phone: "+1 555-0202",
    company: "VertexTech",
    address: "456 Innovation Ave, Austin, TX",
    notes: "Introduced through LinkedIn",
    linkedLeadId: 2n,
    owner: { toString: () => "principal-1" } as never,
    createdAt: BigInt(Date.now() - 12 * 86400000) * 1000000n,
    updatedAt: BigInt(Date.now() - 1 * 86400000) * 1000000n,
  },
  {
    id: 3n,
    name: "Marcus Thompson",
    email: "marcus@growthco.io",
    phone: "+1 555-0203",
    company: "GrowthCo",
    address: "789 Startup Blvd, New York, NY",
    notes: "Attended webinar, strong interest",
    owner: { toString: () => "principal-2" } as never,
    createdAt: BigInt(Date.now() - 7 * 86400000) * 1000000n,
    updatedAt: BigInt(Date.now()) * 1000000n,
  },
  {
    id: 4n,
    name: "Nina Patel",
    email: "nina@alphaventures.com",
    phone: "+1 555-0204",
    company: "Alpha Ventures",
    address: "321 Finance Row, Chicago, IL",
    notes: "Potential partnership opportunity",
    owner: { toString: () => "principal-1" } as never,
    createdAt: BigInt(Date.now() - 5 * 86400000) * 1000000n,
    updatedAt: BigInt(Date.now() - 1 * 86400000) * 1000000n,
  },
];

export function useContacts() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Contact[]>({
    queryKey: CONTACTS_KEY,
    queryFn: async () => {
      if (!actor) return MOCK_CONTACTS;
      return MOCK_CONTACTS;
    },
    enabled: !isFetching,
    staleTime: API_STALE_TIME,
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  const { actor } = useBackendActor();
  return useMutation({
    mutationFn: async (
      contact: Omit<Contact, "id" | "createdAt" | "updatedAt">,
    ) => {
      if (!actor) throw new Error("Not connected");
      return contact;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTACTS_KEY });
    },
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();
  const { actor } = useBackendActor();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTACTS_KEY });
    },
  });
}
