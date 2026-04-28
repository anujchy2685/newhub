import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Filter,
  Plus,
  Search,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDeleteLead, useLeads } from "../../api/leads";
import { StatusBadge } from "../../components/CrmStatusBadge";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Pagination } from "../../components/ui/CrmPagination";
import { notify } from "../../components/ui/Toast";
import { usePagination } from "../../hooks/usePagination";
import { useRole } from "../../hooks/useRole";
import { formatTimestamp, getLeadStatusLabel } from "../../types";
import type { Lead, LeadStatus } from "../../types";
import LeadDetail from "./LeadDetail";
import LeadForm from "./LeadForm";

type StatusFilterKey =
  | "all"
  | "new_"
  | "contacted"
  | "qualified"
  | "negotiating"
  | "closedWon"
  | "closedLost";

const STAGES = [
  "All Stages",
  "Awareness",
  "Discovery",
  "Proposal",
  "Negotiation",
  "Closed",
];

function getStatusVariant(lead: Lead) {
  const key = Object.keys(lead.status)[0] as keyof LeadStatus;
  if (key === "new_") return "new" as const;
  if (key === "closedWon") return "won" as const;
  if (key === "closedLost") return "lost" as const;
  return key as "contacted" | "qualified" | "negotiating";
}

const SKELETON_KEYS = ["sk-1", "sk-2", "sk-3", "sk-4", "sk-5"];

function TableSkeleton() {
  return (
    <div className="p-6 space-y-3" data-ocid="leads.loading_state">
      {SKELETON_KEYS.map((key) => (
        <div key={key} className="flex items-center gap-4">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-24 hidden md:block" />
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-4 w-20 hidden lg:block" />
          <Skeleton className="h-4 w-24 hidden sm:block" />
          <Skeleton className="h-8 w-16" />
        </div>
      ))}
    </div>
  );
}

export default function Leads() {
  const { data: leads = [], isLoading } = useLeads();
  const deleteLead = useDeleteLead();
  const { isAdmin } = useRole();

  const [search, setSearch] = useState(() => {
    const sp = new URLSearchParams(window.location.search);
    return sp.get("q") ?? "";
  });
  const [statusFilter, setStatusFilter] = useState<StatusFilterKey>(() => {
    const sp = new URLSearchParams(window.location.search);
    return (sp.get("status") as StatusFilterKey) ?? "all";
  });
  const [stageFilter, setStageFilter] = useState(() => {
    const sp = new URLSearchParams(window.location.search);
    return sp.get("stage") ?? "All Stages";
  });

  const [deleteTarget, setDeleteTarget] = useState<bigint | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showForm, setShowForm] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [detailLead, setDetailLead] = useState<Lead | null>(null);
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);

  // Persist filters to URL
  useEffect(() => {
    const sp = new URLSearchParams();
    if (search) sp.set("q", search);
    if (statusFilter !== "all") sp.set("status", statusFilter);
    if (stageFilter !== "All Stages") sp.set("stage", stageFilter);
    const query = sp.toString();
    const newUrl = query
      ? `${window.location.pathname}?${query}`
      : window.location.pathname;
    window.history.replaceState(null, "", newUrl);
  }, [search, statusFilter, stageFilter]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return leads.filter((lead) => {
      const matchesSearch =
        !q ||
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "all" || Object.keys(lead.status)[0] === statusFilter;
      const matchesStage =
        stageFilter === "All Stages" || lead.stage === stageFilter;
      return matchesSearch && matchesStatus && matchesStage;
    });
  }, [leads, search, statusFilter, stageFilter]);

  const pagination = usePagination(filtered.length, 10);
  const paginated = filtered.slice(
    Number(pagination.offset),
    Number(pagination.offset) + pagination.pageSize,
  );

  const allPageSelected =
    paginated.length > 0 &&
    paginated.every((l) => selectedIds.has(l.id.toString()));

  const toggleSelectAll = useCallback(() => {
    if (allPageSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const l of paginated) next.delete(l.id.toString());
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const l of paginated) next.add(l.id.toString());
        return next;
      });
    }
  }, [allPageSelected, paginated]);

  const toggleRow = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteLead.mutateAsync(deleteTarget);
      notify.success("Lead deleted successfully");
    } catch {
      notify.error("Failed to delete lead");
    }
    setDeleteTarget(null);
  };

  const handleEditFromDetail = (lead: Lead) => {
    setDetailLead(null);
    setEditingLead(lead);
    setShowForm(true);
  };

  const handleDeleteFromDetail = (id: bigint) => {
    setDetailLead(null);
    setDeleteTarget(id);
  };

  return (
    <div className="space-y-6" data-ocid="leads.page">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Leads
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {leads.length} total lead{leads.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && selectedIds.size > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setBulkAssignOpen(true)}
              data-ocid="leads.bulk_assign_button"
              className="gap-1.5"
            >
              <UserCheck className="w-4 h-4" />
              Assign {selectedIds.size} selected
            </Button>
          )}
          <Button
            onClick={() => {
              setEditingLead(null);
              setShowForm(true);
            }}
            data-ocid="leads.add.primary_button"
            className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground font-medium"
          >
            <Plus className="w-4 h-4" />
            New Lead
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="shadow-subtle border-border">
        <CardContent className="py-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search by name, email, or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-ocid="leads.search_input"
              className="pl-9"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as StatusFilterKey)}
          >
            <SelectTrigger
              className="w-full sm:w-44"
              data-ocid="leads.status_filter.select"
            >
              <Filter className="w-4 h-4 mr-2 text-muted-foreground shrink-0" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="new_">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="negotiating">Negotiating</SelectItem>
              <SelectItem value="closedWon">Won</SelectItem>
              <SelectItem value="closedLost">Lost</SelectItem>
            </SelectContent>
          </Select>
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger
              className="w-full sm:w-40"
              data-ocid="leads.stage_filter.select"
            >
              <SelectValue placeholder="Filter by stage" />
            </SelectTrigger>
            <SelectContent>
              {STAGES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="shadow-subtle border-border overflow-hidden">
        <CardHeader className="pb-0 border-b border-border bg-card">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">
              {filtered.length}{" "}
              {statusFilter !== "all"
                ? `${getLeadStatusLabel({ [statusFilter]: null } as never)} `
                : ""}
              Lead{filtered.length !== 1 ? "s" : ""}
            </CardTitle>
            {selectedIds.size > 0 && (
              <span className="text-xs text-muted-foreground">
                {selectedIds.size} selected
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <TableSkeleton />
          ) : paginated.length === 0 ? (
            <div
              className="py-16 px-8 text-center flex flex-col items-center"
              data-ocid="leads.empty_state"
            >
              <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
                {search ||
                statusFilter !== "all" ||
                stageFilter !== "All Stages" ? (
                  <Search className="w-6 h-6 text-muted-foreground" />
                ) : (
                  <Users className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
              <p className="font-semibold text-foreground text-base">
                {search ||
                statusFilter !== "all" ||
                stageFilter !== "All Stages"
                  ? "No leads match your filters"
                  : "No leads yet"}
              </p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                {search ||
                statusFilter !== "all" ||
                stageFilter !== "All Stages"
                  ? "Try adjusting your search or filter criteria"
                  : "Create your first lead to start tracking your sales pipeline"}
              </p>
              {!(
                search ||
                statusFilter !== "all" ||
                stageFilter !== "All Stages"
              ) && (
                <Button
                  onClick={() => {
                    setEditingLead(null);
                    setShowForm(true);
                  }}
                  className="mt-4 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                  data-ocid="leads.empty_state.add_button"
                >
                  <Plus className="w-4 h-4" />
                  New Lead
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" data-ocid="leads.table">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {isAdmin && (
                      <th className="px-4 py-3 w-10">
                        <Checkbox
                          checked={allPageSelected}
                          onCheckedChange={toggleSelectAll}
                          aria-label="Select all on this page"
                          data-ocid="leads.select_all.checkbox"
                        />
                      </th>
                    )}
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Name
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">
                      Company
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">
                      Stage
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden xl:table-cell">
                      Owner
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">
                      Created
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((lead, i) => {
                    const rowIdx = i + 1;
                    const isSelected = selectedIds.has(lead.id.toString());
                    return (
                      <tr
                        key={lead.id.toString()}
                        data-ocid={`leads.item.${rowIdx}`}
                        className={`border-b border-border last:border-0 transition-colors cursor-pointer ${
                          isSelected ? "bg-primary/5" : "hover:bg-muted/20"
                        }`}
                        onClick={() => setDetailLead(lead)}
                        onKeyUp={(e) =>
                          e.key === "Enter" && setDetailLead(lead)
                        }
                        tabIndex={0}
                      >
                        {isAdmin && (
                          <td
                            className="px-4 py-4 w-10"
                            onClick={(e) => e.stopPropagation()}
                            onKeyUp={(e) => e.stopPropagation()}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() =>
                                toggleRow(lead.id.toString())
                              }
                              aria-label={`Select ${lead.name}`}
                              data-ocid={`leads.checkbox.${rowIdx}`}
                            />
                          </td>
                        )}
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-xs font-semibold text-primary">
                                {lead.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">
                                {lead.name}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {lead.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 hidden md:table-cell">
                          <p className="text-sm text-foreground">
                            {lead.company}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge
                            variant={getStatusVariant(lead)}
                            label={getLeadStatusLabel(lead.status)}
                          />
                        </td>
                        <td className="px-4 py-4 hidden lg:table-cell">
                          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                            <TrendingUp className="w-3.5 h-3.5 text-chart-3" />
                            {lead.stage}
                          </span>
                        </td>
                        <td className="px-4 py-4 hidden xl:table-cell">
                          <span className="text-sm text-muted-foreground">
                            {lead.owner.toString().slice(0, 10)}…
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right hidden sm:table-cell">
                          <span className="text-xs text-muted-foreground">
                            {formatTimestamp(lead.createdAt)}
                          </span>
                        </td>
                        <td
                          className="px-4 py-4 text-right"
                          onClick={(e) => e.stopPropagation()}
                          onKeyUp={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingLead(lead);
                                setShowForm(true);
                              }}
                              data-ocid={`leads.edit_button.${rowIdx}`}
                              className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteTarget(lead.id)}
                              data-ocid={`leads.delete_button.${rowIdx}`}
                              className="h-8 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!isLoading && filtered.length > pagination.pageSize && (
            <div className="px-6 py-4 border-t border-border bg-muted/10">
              <Pagination
                {...pagination}
                total={filtered.length}
                pageSize={pagination.pageSize}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lead Form (New / Edit) */}
      {showForm && (
        <LeadForm
          lead={editingLead}
          onClose={() => {
            setShowForm(false);
            setEditingLead(null);
          }}
        />
      )}

      {/* Lead Detail */}
      {detailLead && (
        <LeadDetail
          lead={detailLead}
          onClose={() => setDetailLead(null)}
          onEdit={handleEditFromDetail}
          onDelete={handleDeleteFromDetail}
        />
      )}

      {/* Bulk assign dialog (admin) */}
      {isAdmin && (
        <ConfirmDialog
          open={bulkAssignOpen}
          onOpenChange={setBulkAssignOpen}
          title={`Assign ${selectedIds.size} Lead${selectedIds.size !== 1 ? "s" : ""}`}
          description="Bulk assign selected leads to you. This action can be undone by editing each lead."
          confirmLabel="Assign to Me"
          variant="default"
          onConfirm={() => {
            setBulkAssignOpen(false);
            setSelectedIds(new Set());
            notify.success(`${selectedIds.size} leads assigned`);
          }}
        />
      )}

      {/* Delete Confirm */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Lead"
        description="This action cannot be undone. The lead and all associated activity will be permanently removed."
        confirmLabel="Delete Lead"
        onConfirm={handleDelete}
        isLoading={deleteLead.isPending}
      />
    </div>
  );
}
