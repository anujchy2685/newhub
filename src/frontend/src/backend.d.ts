import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface PaginatedResult_1 {
    total: bigint;
    offset: bigint;
    limit: bigint;
    items: Array<Task>;
}
export type EntityId = bigint;
export interface ContactFilter {
    owner?: UserId;
    company?: string;
}
export interface Task {
    id: EntityId;
    status: TaskStatus;
    title: string;
    assignedTo: UserId;
    createdAt: Timestamp;
    createdBy: UserId;
    dueDate: Timestamp;
    description: string;
    updatedAt: Timestamp;
    priority: TaskPriority;
}
export interface Contact {
    id: EntityId;
    owner: UserId;
    name: string;
    createdAt: Timestamp;
    email: string;
    updatedAt: Timestamp;
    company: string;
    address: string;
    notes: string;
    phone: string;
    linkedLeadId?: EntityId;
}
export interface PaginatedResult_2 {
    total: bigint;
    offset: bigint;
    limit: bigint;
    items: Array<Lead>;
}
export interface LeadFilter {
    status?: LeadStatus;
    owner?: UserId;
    stage?: string;
}
export interface Lead {
    id: EntityId;
    status: LeadStatus;
    owner: UserId;
    name: string;
    createdAt: Timestamp;
    email: string;
    updatedAt: Timestamp;
    company: string;
    stage: string;
    notes: string;
    phone: string;
}
export type UserId = Principal;
export interface PaginatedResult_3 {
    total: bigint;
    offset: bigint;
    limit: bigint;
    items: Array<Contact>;
}
export interface PaginatedResult {
    total: bigint;
    offset: bigint;
    limit: bigint;
    items: Array<UserProfile>;
}
export interface ActivityRecord {
    id: EntityId;
    action: string;
    userId: UserId;
    entityId: EntityId;
    timestamp: Timestamp;
    entityType: EntityType;
}
export interface PaginatedResult_4 {
    total: bigint;
    offset: bigint;
    limit: bigint;
    items: Array<ActivityRecord>;
}
export interface TaskFilter {
    status?: TaskStatus;
    assignedTo?: UserId;
    priority?: TaskPriority;
}
export interface ActivityFilter {
    userId?: UserId;
    entityType?: EntityType;
}
export interface UserProfile {
    id: UserId;
    joinDate: Timestamp;
    name: string;
    role: UserRole;
    email: string;
}
export enum EntityType {
    contact = "contact",
    lead = "lead",
    task = "task",
    user = "user"
}
export enum LeadStatus {
    new_ = "new",
    closedWon = "closedWon",
    contacted = "contacted",
    negotiating = "negotiating",
    qualified = "qualified",
    closedLost = "closedLost"
}
export enum TaskPriority {
    low = "low",
    high = "high",
    medium = "medium"
}
export enum TaskStatus {
    todo = "todo",
    completed = "completed",
    inProgress = "inProgress"
}
export enum UserRole {
    admin = "admin",
    user = "user"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    changeUserRole(targetUser: Principal, newRole: UserRole): Promise<void>;
    createContact(name: string, email: string, phone: string, company: string, address: string, notes: string, linkedLeadId: bigint | null): Promise<Contact>;
    createLead(name: string, email: string, phone: string, company: string, status: LeadStatus, stage: string, notes: string): Promise<Lead>;
    createTask(title: string, description: string, priority: TaskPriority, dueDate: Timestamp, assignedTo: Principal): Promise<Task>;
    deleteContact(id: bigint): Promise<boolean>;
    deleteLead(id: bigint): Promise<boolean>;
    deleteTask(id: bigint): Promise<boolean>;
    getActivityLog(filter: ActivityFilter, offset: bigint, limit: bigint): Promise<PaginatedResult_4>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getContact(id: bigint): Promise<Contact | null>;
    getContacts(filter: ContactFilter, offset: bigint, limit: bigint): Promise<PaginatedResult_3>;
    getLead(id: bigint): Promise<Lead | null>;
    getLeads(filter: LeadFilter, offset: bigint, limit: bigint): Promise<PaginatedResult_2>;
    getTask(id: bigint): Promise<Task | null>;
    getTasks(filter: TaskFilter, offset: bigint, limit: bigint): Promise<PaginatedResult_1>;
    getTeamMembers(): Promise<Array<UserProfile>>;
    getUserProfile(userId: Principal): Promise<UserProfile | null>;
    inviteUser(email: string, role: UserRole): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    listUsers(offset: bigint, limit: bigint): Promise<PaginatedResult>;
    markTaskComplete(id: bigint): Promise<Task | null>;
    removeUser(userId: Principal): Promise<void>;
    saveCallerUserProfile(name: string, email: string): Promise<void>;
    updateContact(id: bigint, name: string, email: string, phone: string, company: string, address: string, notes: string, linkedLeadId: bigint | null): Promise<Contact | null>;
    updateLead(id: bigint, name: string, email: string, phone: string, company: string, status: LeadStatus, stage: string, notes: string): Promise<Lead | null>;
    updateTask(id: bigint, title: string, description: string, status: TaskStatus, priority: TaskPriority, dueDate: Timestamp, assignedTo: Principal): Promise<Task | null>;
}
