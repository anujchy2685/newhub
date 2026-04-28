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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCreateLead, useUpdateLead } from "../../api/leads";
import { notify } from "../../components/ui/Toast";
import { useRole } from "../../hooks/useRole";
import type { Lead, LeadStatus } from "../../types";

interface LeadFormProps {
  lead?: Lead | null;
  onClose: () => void;
}

type FormFields = {
  name: string;
  email: string;
  phone: string;
  company: string;
  status: string;
  stage: string;
  assignedTo: string;
  notes: string;
};

type FormErrors = Partial<Record<keyof FormFields, string>>;

const STAGES = ["Awareness", "Discovery", "Proposal", "Negotiation", "Closed"];

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "new_", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "negotiating", label: "Negotiating" },
  { value: "closedWon", label: "Won" },
  { value: "closedLost", label: "Lost" },
];

function getStatusKey(status: LeadStatus): string {
  return Object.keys(status)[0];
}

function buildStatus(key: string): LeadStatus {
  return { [key]: null } as LeadStatus;
}

function validate(fields: FormFields): FormErrors {
  const errors: FormErrors = {};
  if (!fields.name.trim()) errors.name = "Name is required";
  if (!fields.email.trim()) {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    errors.email = "Enter a valid email address";
  }
  if (!fields.company.trim()) errors.company = "Company is required";
  if (!fields.status) errors.status = "Status is required";
  if (!fields.stage) errors.stage = "Stage is required";
  return errors;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="text-xs text-destructive mt-1" role="alert">
      {message}
    </p>
  );
}

export default function LeadForm({ lead, onClose }: LeadFormProps) {
  const isEditing = !!lead;
  const createLead = useCreateLead();
  const updateLead = useUpdateLead();
  const { isAdmin } = useRole();

  const [fields, setFields] = useState<FormFields>({
    name: lead?.name ?? "",
    email: lead?.email ?? "",
    phone: lead?.phone ?? "",
    company: lead?.company ?? "",
    status: lead ? getStatusKey(lead.status) : "new_",
    stage: lead?.stage ?? "Awareness",
    assignedTo: lead?.owner.toString() ?? "",
    notes: lead?.notes ?? "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Set<keyof FormFields>>(new Set());

  // Re-initialise when lead prop changes
  useEffect(() => {
    if (lead) {
      setFields({
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        company: lead.company,
        status: getStatusKey(lead.status),
        stage: lead.stage,
        assignedTo: lead.owner.toString(),
        notes: lead.notes,
      });
      setErrors({});
      setTouched(new Set());
    }
  }, [lead]);

  const set = (key: keyof FormFields) => (value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (touched.has(key)) {
      setErrors((prev) => ({
        ...prev,
        [key]: validate({ ...fields, [key]: value })[key],
      }));
    }
  };

  const blur = (key: keyof FormFields) => () => {
    setTouched((prev) => new Set(prev).add(key));
    setErrors((prev) => ({ ...prev, [key]: validate(fields)[key] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched = new Set(Object.keys(fields) as (keyof FormFields)[]);
    setTouched(allTouched);
    const errs = validate(fields);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const ownerPrincipal = {
      toString: () => fields.assignedTo || "principal-1",
    } as never;

    try {
      if (isEditing && lead) {
        await updateLead.mutateAsync({
          ...lead,
          name: fields.name.trim(),
          email: fields.email.trim(),
          phone: fields.phone.trim(),
          company: fields.company.trim(),
          status: buildStatus(fields.status),
          stage: fields.stage,
          owner: ownerPrincipal,
          notes: fields.notes.trim(),
          updatedAt: BigInt(Date.now()) * 1000000n,
        });
        notify.success("Lead updated successfully");
      } else {
        await createLead.mutateAsync({
          name: fields.name.trim(),
          email: fields.email.trim(),
          phone: fields.phone.trim(),
          company: fields.company.trim(),
          status: buildStatus(fields.status),
          stage: fields.stage,
          owner: ownerPrincipal,
          notes: fields.notes.trim(),
        });
        notify.success("Lead created successfully");
      }
      onClose();
    } catch {
      notify.error(
        isEditing ? "Failed to update lead" : "Failed to create lead",
      );
    }
  };

  const isPending = createLead.isPending || updateLead.isPending;

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        className="w-full sm:max-w-lg overflow-y-auto"
        data-ocid="leads.form.sheet"
      >
        <SheetHeader className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle className="text-lg font-display font-bold">
                {isEditing ? "Edit Lead" : "New Lead"}
              </SheetTitle>
              <SheetDescription className="text-sm text-muted-foreground mt-0.5">
                {isEditing
                  ? "Update lead information and status"
                  : "Add a new lead to your pipeline"}
              </SheetDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
              data-ocid="leads.form.close_button"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </SheetHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Name */}
          <div>
            <Label htmlFor="lead-name" className="text-sm font-medium">
              Full Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="lead-name"
              placeholder="e.g. Olivia Martin"
              value={fields.name}
              onChange={(e) => set("name")(e.target.value)}
              onBlur={blur("name")}
              data-ocid="leads.form.name.input"
              className={`mt-1.5 ${errors.name ? "border-destructive" : ""}`}
            />
            <FieldError
              message={errors.name}
              data-ocid="leads.form.name.field_error"
            />
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="lead-email" className="text-sm font-medium">
              Email <span className="text-destructive">*</span>
            </Label>
            <Input
              id="lead-email"
              type="email"
              placeholder="olivia@company.com"
              value={fields.email}
              onChange={(e) => set("email")(e.target.value)}
              onBlur={blur("email")}
              data-ocid="leads.form.email.input"
              className={`mt-1.5 ${errors.email ? "border-destructive" : ""}`}
            />
            <FieldError
              message={errors.email}
              data-ocid="leads.form.email.field_error"
            />
          </div>

          {/* Phone */}
          <div>
            <Label htmlFor="lead-phone" className="text-sm font-medium">
              Phone
            </Label>
            <Input
              id="lead-phone"
              type="tel"
              placeholder="+1 555-0100"
              value={fields.phone}
              onChange={(e) => set("phone")(e.target.value)}
              onBlur={blur("phone")}
              data-ocid="leads.form.phone.input"
              className="mt-1.5"
            />
          </div>

          {/* Company */}
          <div>
            <Label htmlFor="lead-company" className="text-sm font-medium">
              Company <span className="text-destructive">*</span>
            </Label>
            <Input
              id="lead-company"
              placeholder="e.g. TechCorp Solutions"
              value={fields.company}
              onChange={(e) => set("company")(e.target.value)}
              onBlur={blur("company")}
              data-ocid="leads.form.company.input"
              className={`mt-1.5 ${errors.company ? "border-destructive" : ""}`}
            />
            <FieldError
              message={errors.company}
              data-ocid="leads.form.company.field_error"
            />
          </div>

          {/* Status + Stage */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">
                Status <span className="text-destructive">*</span>
              </Label>
              <Select value={fields.status} onValueChange={set("status")}>
                <SelectTrigger
                  className={`mt-1.5 ${errors.status ? "border-destructive" : ""}`}
                  data-ocid="leads.form.status.select"
                >
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.status} />
            </div>

            <div>
              <Label className="text-sm font-medium">
                Stage <span className="text-destructive">*</span>
              </Label>
              <Select value={fields.stage} onValueChange={set("stage")}>
                <SelectTrigger
                  className={`mt-1.5 ${errors.stage ? "border-destructive" : ""}`}
                  data-ocid="leads.form.stage.select"
                >
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent>
                  {STAGES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.stage} />
            </div>
          </div>

          {/* Assigned To (Admin only) */}
          {isAdmin && (
            <div>
              <Label htmlFor="lead-assigned" className="text-sm font-medium">
                Assigned To
              </Label>
              <Select
                value={fields.assignedTo}
                onValueChange={set("assignedTo")}
              >
                <SelectTrigger
                  className="mt-1.5"
                  data-ocid="leads.form.assigned_to.select"
                >
                  <SelectValue placeholder="Select team member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="principal-1">Alex Thompson</SelectItem>
                  <SelectItem value="principal-2">Liam O'Donnell</SelectItem>
                  <SelectItem value="principal-3">Emma Rodriguez</SelectItem>
                  <SelectItem value="principal-4">Marcus Lee</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Notes */}
          <div>
            <Label htmlFor="lead-notes" className="text-sm font-medium">
              Notes
            </Label>
            <Textarea
              id="lead-notes"
              placeholder="Add any relevant notes about this lead..."
              value={fields.notes}
              onChange={(e) => set("notes")(e.target.value)}
              data-ocid="leads.form.notes.textarea"
              className="mt-1.5 resize-none"
              rows={4}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-ocid="leads.form.cancel_button"
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-medium"
              data-ocid="leads.form.submit_button"
              disabled={isPending}
            >
              {isPending
                ? isEditing
                  ? "Saving..."
                  : "Creating..."
                : isEditing
                  ? "Save Changes"
                  : "Create Lead"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
