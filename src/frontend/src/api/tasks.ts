import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Task } from "../types";
import { API_STALE_TIME, useBackendActor } from "./client";

export const TASKS_KEY = ["tasks"] as const;

const now = Date.now();
const day = 86400000;

const MOCK_TASKS: Task[] = [
  {
    id: 1n,
    title: "Follow-up with Liam O'Donnell",
    description: "Send proposal document and schedule a call",
    status: { completed: null },
    priority: { high: null },
    dueDate: BigInt(now - 2 * day) * 1000000n,
    assignedTo: { toString: () => "principal-1" } as never,
    createdBy: { toString: () => "principal-1" } as never,
    createdAt: BigInt(now - 5 * day) * 1000000n,
    updatedAt: BigInt(now - 2 * day) * 1000000n,
  },
  {
    id: 2n,
    title: "Prepare Q4 Sales Report",
    description: "Compile lead conversion stats and revenue projections",
    status: { inProgress: null },
    priority: { high: null },
    dueDate: BigInt(now + 1 * day) * 1000000n,
    assignedTo: { toString: () => "principal-1" } as never,
    createdBy: { toString: () => "principal-1" } as never,
    createdAt: BigInt(now - 3 * day) * 1000000n,
    updatedAt: BigInt(now) * 1000000n,
  },
  {
    id: 3n,
    title: "Demo for David Chen",
    description: "Set up demo environment and walkthrough slides",
    status: { todo: null },
    priority: { medium: null },
    dueDate: BigInt(now + 3 * day) * 1000000n,
    assignedTo: { toString: () => "principal-2" } as never,
    createdBy: { toString: () => "principal-1" } as never,
    createdAt: BigInt(now - 1 * day) * 1000000n,
    updatedAt: BigInt(now) * 1000000n,
  },
  {
    id: 4n,
    title: "Update contact records",
    description: "Sync CRM data with latest information from marketing",
    status: { todo: null },
    priority: { low: null },
    dueDate: BigInt(now + 5 * day) * 1000000n,
    assignedTo: { toString: () => "principal-2" } as never,
    createdBy: { toString: () => "principal-2" } as never,
    createdAt: BigInt(now - 2 * day) * 1000000n,
    updatedAt: BigInt(now) * 1000000n,
  },
  {
    id: 5n,
    title: "Negotiate contract with James Rivera",
    description: "Review legal terms and send revised contract",
    status: { inProgress: null },
    priority: { high: null },
    dueDate: BigInt(now + 2 * day) * 1000000n,
    assignedTo: { toString: () => "principal-1" } as never,
    createdBy: { toString: () => "principal-1" } as never,
    createdAt: BigInt(now - 4 * day) * 1000000n,
    updatedAt: BigInt(now - 1 * day) * 1000000n,
  },
];

export function useTasks() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Task[]>({
    queryKey: TASKS_KEY,
    queryFn: async () => {
      if (!actor) return MOCK_TASKS;
      return MOCK_TASKS;
    },
    enabled: !isFetching,
    staleTime: API_STALE_TIME,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  const { actor } = useBackendActor();
  return useMutation({
    mutationFn: async (task: Omit<Task, "id" | "createdAt" | "updatedAt">) => {
      if (!actor) throw new Error("Not connected");
      return task;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  const { actor } = useBackendActor();
  return useMutation({
    mutationFn: async (task: Task) => {
      if (!actor) throw new Error("Not connected");
      return task;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  const { actor } = useBackendActor();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return id;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}
