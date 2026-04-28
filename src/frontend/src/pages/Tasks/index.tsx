import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Calendar, Edit2, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDeleteTask, useTasks, useUpdateTask } from "../../api/tasks";
import { StatusBadge } from "../../components/CrmStatusBadge";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { notify } from "../../components/ui/Toast";
import {
  formatTimestamp,
  getTaskPriorityLabel,
  getTaskStatusLabel,
} from "../../types";
import type { Task, TaskPriority, TaskStatus } from "../../types";
import TaskForm from "./TaskForm";

type StatusFilter = "all" | "todo" | "inProgress" | "completed";
type PriorityFilter = "all" | "low" | "medium" | "high";

function getStatusKey(status: TaskStatus): string {
  return Object.keys(status)[0];
}

function getPriorityKey(priority: TaskPriority): string {
  return Object.keys(priority)[0];
}

function isApproachingDeadline(task: Task): boolean {
  if ("completed" in task.status) return false;
  const dueDateMs = Number(task.dueDate) / 1_000_000;
  const diff = dueDateMs - Date.now();
  return diff > 0 && diff <= 60 * 60 * 1000; // within 1 hour
}

function getUserName(principalStr: string): string {
  const map: Record<string, string> = {
    "principal-1": "Alex Thompson",
    "principal-2": "Jordan Rivera",
    "principal-3": "Sam Chen",
    "principal-4": "Morgan Lee",
  };
  return map[principalStr] ?? principalStr;
}

function readSearchParam(key: string, fallback: string): string {
  const params = new URLSearchParams(window.location.search);
  return params.get(key) ?? fallback;
}

function updateSearchParams(updates: Record<string, string>) {
  const params = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(updates)) {
    if (v === "" || v === "all") {
      params.delete(k);
    } else {
      params.set(k, v);
    }
  }
  const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}`;
  window.history.replaceState(null, "", newUrl);
}

export default function Tasks() {
  const { data: tasks = [], isLoading } = useTasks();
  const deleteTask = useDeleteTask();
  const updateTask = useUpdateTask();

  const [search, setSearch] = useState(() => readSearchParam("q", ""));
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    () => readSearchParam("status", "all") as StatusFilter,
  );
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>(
    () => readSearchParam("priority", "all") as PriorityFilter,
  );
  const [assignedFilter, setAssignedFilter] = useState(() =>
    readSearchParam("assigned", "all"),
  );

  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<bigint | null>(null);

  // Sync filters to URL
  useEffect(() => {
    updateSearchParams({
      q: search,
      status: statusFilter,
      priority: priorityFilter,
      assigned: assignedFilter,
    });
  }, [search, statusFilter, priorityFilter, assignedFilter]);

  // Toast deadline notifications
  const notifiedIds = useRef<Set<string>>(new Set());
  const checkDeadlines = useCallback(() => {
    for (const task of tasks) {
      const id = task.id.toString();
      if (isApproachingDeadline(task) && !notifiedIds.current.has(id)) {
        notifiedIds.current.add(id);
        const dueMs = Number(task.dueDate) / 1_000_000;
        const minsLeft = Math.round((dueMs - Date.now()) / 60000);
        notify.taskDeadline(
          task.title,
          `in ${minsLeft} minute${minsLeft !== 1 ? "s" : ""}`,
        );
      }
    }
  }, [tasks]);

  // Check on load and every 5 minutes
  useEffect(() => {
    if (tasks.length === 0) return;
    checkDeadlines();
    const interval = setInterval(checkDeadlines, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [tasks, checkDeadlines]);

  const filtered = tasks.filter((t) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === "all" || getStatusKey(t.status) === statusFilter;
    const matchesPriority =
      priorityFilter === "all" || getPriorityKey(t.priority) === priorityFilter;
    const matchesAssigned =
      assignedFilter === "all" || t.assignedTo?.toString() === assignedFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesAssigned;
  });

  const handleToggleComplete = async (task: Task) => {
    const newStatus: TaskStatus =
      "completed" in task.status ? { todo: null } : { completed: null };
    try {
      await updateTask.mutateAsync({
        ...task,
        status: newStatus,
        updatedAt: BigInt(Date.now()) * 1_000_000n,
      });
      notify.success(
        "completed" in task.status ? "Task reopened" : "Task marked complete",
      );
    } catch {
      notify.error("Failed to update task");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTask.mutateAsync(deleteTarget);
      notify.success("Task deleted");
    } catch {
      notify.error("Failed to delete task");
    }
    setDeleteTarget(null);
  };

  function openEdit(task: Task) {
    setEditTask(task);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditTask(null);
  }

  const counts = {
    all: tasks.length,
    todo: tasks.filter((t) => "todo" in t.status).length,
    inProgress: tasks.filter((t) => "inProgress" in t.status).length,
    completed: tasks.filter((t) => "completed" in t.status).length,
  };

  return (
    <div className="space-y-6" data-ocid="tasks.page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Tasks
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {counts.all} total · {counts.inProgress} in progress · {counts.todo}{" "}
            to do
          </p>
        </div>
        <Button
          onClick={() => {
            setEditTask(null);
            setShowForm(true);
          }}
          data-ocid="tasks.add.primary_button"
          className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
        >
          <Plus className="w-4 h-4" />
          New Task
        </Button>
      </div>

      {/* Summary chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(
          [
            {
              key: "all",
              label: "All Tasks",
              count: counts.all,
              variant: "default",
            },
            {
              key: "todo",
              label: "To Do",
              count: counts.todo,
              variant: "todo",
            },
            {
              key: "inProgress",
              label: "In Progress",
              count: counts.inProgress,
              variant: "inProgress",
            },
            {
              key: "completed",
              label: "Completed",
              count: counts.completed,
              variant: "completed",
            },
          ] as const
        ).map(({ key, label, count, variant }) => (
          <button
            key={key}
            type="button"
            data-ocid={`tasks.tab.${key}`}
            onClick={() => setStatusFilter(key as StatusFilter)}
            className={`rounded-xl border p-3 text-left transition-all hover:shadow-md ${
              statusFilter === key
                ? "border-primary bg-primary/5 shadow-sm"
                : "border-border bg-card hover:border-primary/40"
            }`}
          >
            <p className="text-xs text-muted-foreground font-medium">{label}</p>
            <p className="text-2xl font-bold font-display text-foreground mt-0.5">
              {count}
            </p>
            {variant !== "default" && (
              <StatusBadge
                variant={variant}
                label={label}
                className="mt-1 text-[10px]"
              />
            )}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <Card className="shadow-subtle">
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by title or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-ocid="tasks.search_input"
                className="pl-9"
              />
            </div>
            <Select
              value={priorityFilter}
              onValueChange={(v) => setPriorityFilter(v as PriorityFilter)}
            >
              <SelectTrigger
                className="w-full sm:w-[160px]"
                data-ocid="tasks.priority.select"
              >
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
            <Select value={assignedFilter} onValueChange={setAssignedFilter}>
              <SelectTrigger
                className="w-full sm:w-[180px]"
                data-ocid="tasks.assigned.select"
              >
                <SelectValue placeholder="Assigned To" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Members</SelectItem>
                <SelectItem value="principal-1">Alex Thompson</SelectItem>
                <SelectItem value="principal-2">Jordan Rivera</SelectItem>
                <SelectItem value="principal-3">Sam Chen</SelectItem>
                <SelectItem value="principal-4">Morgan Lee</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="shadow-subtle">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3" data-ocid="tasks.loading_state">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-md" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="py-16 flex flex-col items-center justify-center text-center"
              data-ocid="tasks.empty_state"
            >
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <Calendar className="w-7 h-7 text-muted-foreground" />
              </div>
              <p className="font-semibold text-foreground text-base">
                No tasks found
              </p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                {search ||
                statusFilter !== "all" ||
                priorityFilter !== "all" ||
                assignedFilter !== "all"
                  ? "Try adjusting your filters or search query"
                  : "Create your first task to get started"}
              </p>
              {!(
                search ||
                statusFilter !== "all" ||
                priorityFilter !== "all" ||
                assignedFilter !== "all"
              ) && (
                <Button
                  onClick={() => {
                    setEditTask(null);
                    setShowForm(true);
                  }}
                  className="mt-4 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                  data-ocid="tasks.empty.add_button"
                >
                  <Plus className="w-4 h-4" />
                  New Task
                </Button>
              )}
            </div>
          ) : (
            <Table data-ocid="tasks.table">
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="w-10 pl-4" />
                  <TableHead className="font-semibold text-foreground">
                    Title
                  </TableHead>
                  <TableHead className="font-semibold text-foreground">
                    Status
                  </TableHead>
                  <TableHead className="font-semibold text-foreground">
                    Priority
                  </TableHead>
                  <TableHead className="font-semibold text-foreground">
                    Due Date
                  </TableHead>
                  <TableHead className="font-semibold text-foreground">
                    Assigned To
                  </TableHead>
                  <TableHead className="w-24 text-right pr-4 font-semibold text-foreground">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((task, i) => {
                  const isCompleted = "completed" in task.status;
                  const dueMs = Number(task.dueDate) / 1_000_000;
                  const isOverdue = !isCompleted && dueMs < Date.now();
                  const isApproaching = isApproachingDeadline(task);

                  return (
                    <TableRow
                      key={task.id.toString()}
                      data-ocid={`tasks.item.${i + 1}`}
                      className={`transition-colors ${
                        isOverdue
                          ? "bg-destructive/5 hover:bg-destructive/10"
                          : isApproaching
                            ? "bg-accent/5 hover:bg-accent/10"
                            : ""
                      }`}
                    >
                      <TableCell className="pl-4">
                        <Checkbox
                          checked={isCompleted}
                          onCheckedChange={() => handleToggleComplete(task)}
                          data-ocid={`tasks.checkbox.${i + 1}`}
                          aria-label={`Mark "${task.title}" complete`}
                          className="border-border"
                        />
                      </TableCell>
                      <TableCell className="max-w-[220px]">
                        <p
                          className={`text-sm font-medium truncate ${
                            isCompleted
                              ? "line-through text-muted-foreground"
                              : isOverdue
                                ? "text-destructive"
                                : "text-foreground"
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {task.description}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          variant={
                            getStatusKey(task.status) as
                              | "todo"
                              | "inProgress"
                              | "completed"
                          }
                          label={getTaskStatusLabel(task.status)}
                        />
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          variant={
                            getPriorityKey(task.priority) as
                              | "low"
                              | "medium"
                              | "high"
                          }
                          label={getTaskPriorityLabel(task.priority)}
                        />
                      </TableCell>
                      <TableCell>
                        <span
                          className={`text-sm ${
                            isOverdue
                              ? "text-destructive font-medium"
                              : isApproaching
                                ? "text-accent font-medium"
                                : "text-muted-foreground"
                          }`}
                        >
                          {isOverdue && "⚠ "}
                          {formatTimestamp(task.dueDate)}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getUserName(task.assignedTo?.toString() ?? "")}
                      </TableCell>
                      <TableCell className="pr-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(task)}
                            data-ocid={`tasks.edit_button.${i + 1}`}
                            className="h-8 w-8 p-0 hover:bg-muted"
                            aria-label="Edit task"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteTarget(task.id)}
                            data-ocid={`tasks.delete_button.${i + 1}`}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                            aria-label="Delete task"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Task Form Modal */}
      {showForm && <TaskForm task={editTask} onClose={closeForm} />}

      {/* Confirm Delete */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Task"
        description="This action cannot be undone. The task will be permanently removed."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        isLoading={deleteTask.isPending}
      />
    </div>
  );
}
