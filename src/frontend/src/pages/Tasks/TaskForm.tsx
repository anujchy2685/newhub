import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCreateTask, useUpdateTask } from "../../api/tasks";
import { notify } from "../../components/ui/Toast";
import type { Task, TaskPriority, TaskStatus } from "../../types";

interface TaskFormProps {
  task?: Task | null;
  onClose: () => void;
}

interface FormValues {
  title: string;
  description: string;
  dueDate: string;
  status: string;
  priority: string;
  assignedTo: string;
}

interface FormErrors {
  title?: string;
  dueDate?: string;
  assignedTo?: string;
}

function parseStatus(value: string): TaskStatus {
  if (value === "inProgress") return { inProgress: null };
  if (value === "completed") return { completed: null };
  return { todo: null };
}

function parsePriority(value: string): TaskPriority {
  if (value === "medium") return { medium: null };
  if (value === "high") return { high: null };
  return { low: null };
}

function getStatusKey(status: TaskStatus): string {
  return Object.keys(status)[0];
}

function getPriorityKey(priority: TaskPriority): string {
  return Object.keys(priority)[0];
}

function timestampToDueDateString(ts: bigint): string {
  const d = new Date(Number(ts) / 1_000_000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function TaskForm({ task, onClose }: TaskFormProps) {
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const isEditing = !!task;

  const [values, setValues] = useState<FormValues>({
    title: task?.title ?? "",
    description: task?.description ?? "",
    dueDate: task ? timestampToDueDateString(task.dueDate) : "",
    status: task ? getStatusKey(task.status) : "todo",
    priority: task ? getPriorityKey(task.priority) : "medium",
    assignedTo: task?.assignedTo?.toString() ?? "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof FormErrors, boolean>>
  >({});

  useEffect(() => {
    if (task) {
      setValues({
        title: task.title,
        description: task.description,
        dueDate: timestampToDueDateString(task.dueDate),
        status: getStatusKey(task.status),
        priority: getPriorityKey(task.priority),
        assignedTo: task.assignedTo?.toString() ?? "",
      });
    }
  }, [task]);

  function validate(vals: FormValues): FormErrors {
    const errs: FormErrors = {};
    if (!vals.title.trim()) errs.title = "Title is required";
    if (!vals.dueDate) errs.dueDate = "Due date is required";
    if (!vals.assignedTo.trim()) errs.assignedTo = "Assigned To is required";
    return errs;
  }

  function handleBlur(field: keyof FormErrors) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const errs = validate(values);
    setErrors(errs);
  }

  function set(field: keyof FormValues, value: string) {
    const updated = { ...values, [field]: value };
    setValues(updated);
    if (touched[field as keyof FormErrors]) {
      setErrors(validate(updated));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const allTouched: Partial<Record<keyof FormErrors, boolean>> = {
      title: true,
      dueDate: true,
      assignedTo: true,
    };
    setTouched(allTouched);
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const dueDateMs = new Date(`${values.dueDate}T12:00:00`).getTime();
    const dueDateNs = BigInt(dueDateMs) * 1_000_000n;

    try {
      if (isEditing && task) {
        await updateTask.mutateAsync({
          ...task,
          title: values.title.trim(),
          description: values.description.trim(),
          dueDate: dueDateNs,
          status: parseStatus(values.status),
          priority: parsePriority(values.priority),
          assignedTo: { toString: () => values.assignedTo } as never,
          updatedAt: BigInt(Date.now()) * 1_000_000n,
        });
        notify.success("Task updated successfully");
      } else {
        await createTask.mutateAsync({
          title: values.title.trim(),
          description: values.description.trim(),
          dueDate: dueDateNs,
          status: parseStatus(values.status),
          priority: parsePriority(values.priority),
          assignedTo: { toString: () => values.assignedTo } as never,
          createdBy: { toString: () => "current-user" } as never,
        });
        notify.success("Task created successfully");
      }
      onClose();
    } catch {
      notify.error(
        isEditing ? "Failed to update task" : "Failed to create task",
      );
    }
  }

  const isPending = createTask.isPending || updateTask.isPending;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
      data-ocid="tasks.dialog"
    >
      <div className="bg-card rounded-xl shadow-lg border border-border w-full max-w-lg mx-4 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <h2 className="text-lg font-display font-semibold text-foreground">
            {isEditing ? "Edit Task" : "New Task"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            data-ocid="tasks.close_button"
            className="text-muted-foreground hover:text-foreground transition-colors rounded-md p-1 hover:bg-muted"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto">
          <div className="px-6 py-5 space-y-5">
            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="task-title" className="text-sm font-medium">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="task-title"
                data-ocid="tasks.title.input"
                placeholder="e.g. Follow up with client"
                value={values.title}
                onChange={(e) => set("title", e.target.value)}
                onBlur={() => handleBlur("title")}
                className={
                  touched.title && errors.title ? "border-destructive" : ""
                }
              />
              {touched.title && errors.title && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="tasks.title.field_error"
                >
                  {errors.title}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="task-desc" className="text-sm font-medium">
                Description
              </Label>
              <Textarea
                id="task-desc"
                data-ocid="tasks.description.textarea"
                placeholder="Add more details about this task..."
                value={values.description}
                onChange={(e) => set("description", e.target.value)}
                rows={3}
              />
            </div>

            {/* Due Date */}
            <div className="space-y-1.5">
              <Label htmlFor="task-due" className="text-sm font-medium">
                Due Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="task-due"
                type="date"
                data-ocid="tasks.duedate.input"
                value={values.dueDate}
                onChange={(e) => set("dueDate", e.target.value)}
                onBlur={() => handleBlur("dueDate")}
                className={
                  touched.dueDate && errors.dueDate ? "border-destructive" : ""
                }
              />
              {touched.dueDate && errors.dueDate && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="tasks.duedate.field_error"
                >
                  {errors.dueDate}
                </p>
              )}
            </div>

            {/* Status & Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Status</Label>
                <Select
                  value={values.status}
                  onValueChange={(v) => set("status", v)}
                >
                  <SelectTrigger data-ocid="tasks.status.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">To Do</SelectItem>
                    <SelectItem value="inProgress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Priority</Label>
                <Select
                  value={values.priority}
                  onValueChange={(v) => set("priority", v)}
                >
                  <SelectTrigger data-ocid="tasks.priority.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Assigned To */}
            <div className="space-y-1.5">
              <Label htmlFor="task-assigned" className="text-sm font-medium">
                Assigned To <span className="text-destructive">*</span>
              </Label>
              <Select
                value={values.assignedTo}
                onValueChange={(v) => {
                  set("assignedTo", v);
                  setTouched((p) => ({ ...p, assignedTo: true }));
                }}
              >
                <SelectTrigger
                  id="task-assigned"
                  data-ocid="tasks.assigned.select"
                  className={
                    touched.assignedTo && errors.assignedTo
                      ? "border-destructive"
                      : ""
                  }
                >
                  <SelectValue placeholder="Select team member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="principal-1">Alex Thompson</SelectItem>
                  <SelectItem value="principal-2">Jordan Rivera</SelectItem>
                  <SelectItem value="principal-3">Sam Chen</SelectItem>
                  <SelectItem value="principal-4">Morgan Lee</SelectItem>
                </SelectContent>
              </Select>
              {touched.assignedTo && errors.assignedTo && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="tasks.assigned.field_error"
                >
                  {errors.assignedTo}
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-border bg-muted/30 flex items-center justify-end gap-3 shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="tasks.cancel_button"
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="tasks.submit_button"
              disabled={isPending}
              className="bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {isPending
                ? isEditing
                  ? "Saving..."
                  : "Creating..."
                : isEditing
                  ? "Save Changes"
                  : "Create Task"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
