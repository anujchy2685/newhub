import type { Principal } from "@icp-sdk/core/principal";

export type UserId = Principal;
export type Timestamp = bigint;
export type EntityId = bigint;

export interface PaginationParams {
  offset: bigint;
  limit: bigint;
}

export interface PaginatedResult<T> {
  items: T[];
  total: bigint;
  offset: bigint;
  limit: bigint;
}

export type UserRole = { admin: null } | { user: null };

export interface UserProfile {
  id: UserId;
  name: string;
  email: string;
  role: UserRole;
  joinDate: Timestamp;
}

export type LeadStatus =
  | { new_: null }
  | { contacted: null }
  | { qualified: null }
  | { negotiating: null }
  | { closedWon: null }
  | { closedLost: null };

export interface Lead {
  id: EntityId;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: LeadStatus;
  stage: string;
  owner: UserId;
  notes: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface LeadFilter {
  status?: LeadStatus;
  stage?: string;
  owner?: UserId;
}

export interface Contact {
  id: EntityId;
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  notes: string;
  linkedLeadId?: EntityId;
  owner: UserId;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type TaskStatus =
  | { todo: null }
  | { inProgress: null }
  | { completed: null };

export type TaskPriority = { low: null } | { medium: null } | { high: null };

export interface Task {
  id: EntityId;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Timestamp;
  assignedTo: UserId;
  createdBy: UserId;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type EntityType = { lead: null } | { contact: null } | { task: null };

export interface ActivityRecord {
  id: EntityId;
  action: string;
  entityType: EntityType;
  entityId: EntityId;
  userId: UserId;
  timestamp: Timestamp;
}

export function getLeadStatusLabel(status: LeadStatus): string {
  if ("new_" in status) return "New";
  if ("contacted" in status) return "Contacted";
  if ("qualified" in status) return "Qualified";
  if ("negotiating" in status) return "Negotiating";
  if ("closedWon" in status) return "Won";
  if ("closedLost" in status) return "Lost";
  return "Unknown";
}

export function getTaskStatusLabel(status: TaskStatus): string {
  if ("todo" in status) return "To Do";
  if ("inProgress" in status) return "In Progress";
  if ("completed" in status) return "Completed";
  return "Unknown";
}

export function getTaskPriorityLabel(priority: TaskPriority): string {
  if ("low" in priority) return "Low";
  if ("medium" in priority) return "Medium";
  if ("high" in priority) return "High";
  return "Unknown";
}

export function getRoleLabel(role: UserRole): string {
  if ("admin" in role) return "Admin";
  if ("user" in role) return "User";
  return "Unknown";
}

export function formatTimestamp(ts: Timestamp): string {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
