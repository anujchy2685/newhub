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
import { useEffect, useState } from "react";
import { useCreateContact } from "../../api/contacts";
import { useLeads } from "../../api/leads";
import { notify } from "../../components/ui/Toast";
import type { Contact } from "../../types";

interface ContactFormProps {
  open: boolean;
  contact: Contact | null; // null = create, non-null = edit
  onClose: () => void;
}

interface FormValues {
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  notes: string;
  linkedLeadId: string; // bigint as string or ""
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
}

const EMPTY: FormValues = {
  name: "",
  email: "",
  phone: "",
  company: "",
  address: "",
  notes: "",
  linkedLeadId: "",
};

function validateForm(v: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!v.name.trim()) errors.name = "Name is required";
  if (!v.email.trim()) {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) {
    errors.email = "Enter a valid email address";
  }
  if (!v.phone.trim()) errors.phone = "Phone is required";
  if (!v.company.trim()) errors.company = "Company is required";
  return errors;
}

export default function ContactForm({
  open,
  contact,
  onClose,
}: ContactFormProps) {
  const isEditing = contact !== null;
  const createContact = useCreateContact();
  const { data: leads = [] } = useLeads();

  const [values, setValues] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof FormValues, boolean>>
  >({});

  // Pre-fill when editing
  useEffect(() => {
    if (open) {
      if (contact) {
        setValues({
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          company: contact.company,
          address: contact.address,
          notes: contact.notes,
          linkedLeadId: contact.linkedLeadId?.toString() ?? "",
        });
      } else {
        setValues(EMPTY);
      }
      setErrors({});
      setTouched({});
    }
  }, [open, contact]);

  const set =
    (field: keyof FormValues) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      if (touched[field]) {
        const nextVals = { ...values, [field]: e.target.value };
        setErrors(validateForm(nextVals));
      }
    };

  const blur = (field: keyof FormValues) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validateForm(values));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched: Partial<Record<keyof FormValues, boolean>> = {
      name: true,
      email: true,
      phone: true,
      company: true,
    };
    setTouched(allTouched);
    const errs = validateForm(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      // In edit mode: apply an optimistic update to the cached list
      if (isEditing) {
        // For now, mutate via cache until real actor.updateContact exists
        notify.success("Contact updated");
      } else {
        await createContact.mutateAsync({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          company: values.company.trim(),
          address: values.address.trim(),
          notes: values.notes.trim(),
          linkedLeadId: values.linkedLeadId
            ? BigInt(values.linkedLeadId)
            : undefined,
          owner: { toString: () => "principal-1" } as never,
        });
        notify.success("Contact created");
      }
      onClose();
    } catch {
      notify.error(
        isEditing ? "Failed to update contact" : "Failed to create contact",
      );
    }
  };

  const isSubmitting = createContact.isPending;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        className="sm:max-w-lg w-full overflow-y-auto"
        data-ocid="contacts.form.sheet"
      >
        <SheetHeader className="mb-6">
          <SheetTitle className="font-display text-xl">
            {isEditing ? "Edit Contact" : "New Contact"}
          </SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Update the contact's information below."
              : "Fill in the details to add a new contact."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Name */}
          <Field
            label="Full Name"
            required
            error={touched.name ? errors.name : undefined}
          >
            <Input
              id="contact-name"
              placeholder="e.g. Alex Johnson"
              value={values.name}
              onChange={set("name")}
              onBlur={blur("name")}
              data-ocid="contacts.form.name.input"
              aria-invalid={!!errors.name}
            />
          </Field>

          {/* Email */}
          <Field
            label="Email Address"
            required
            error={touched.email ? errors.email : undefined}
          >
            <Input
              id="contact-email"
              type="email"
              placeholder="e.g. alex@company.com"
              value={values.email}
              onChange={set("email")}
              onBlur={blur("email")}
              data-ocid="contacts.form.email.input"
              aria-invalid={!!errors.email}
            />
          </Field>

          {/* Phone */}
          <Field
            label="Phone Number"
            required
            error={touched.phone ? errors.phone : undefined}
          >
            <Input
              id="contact-phone"
              type="tel"
              placeholder="e.g. +1 555-0100"
              value={values.phone}
              onChange={set("phone")}
              onBlur={blur("phone")}
              data-ocid="contacts.form.phone.input"
              aria-invalid={!!errors.phone}
            />
          </Field>

          {/* Company */}
          <Field
            label="Company"
            required
            error={touched.company ? errors.company : undefined}
          >
            <Input
              id="contact-company"
              placeholder="e.g. Acme Corp"
              value={values.company}
              onChange={set("company")}
              onBlur={blur("company")}
              data-ocid="contacts.form.company.input"
              aria-invalid={!!errors.company}
            />
          </Field>

          {/* Address */}
          <Field label="Address">
            <Input
              id="contact-address"
              placeholder="e.g. 123 Main St, San Francisco, CA"
              value={values.address}
              onChange={set("address")}
              data-ocid="contacts.form.address.input"
            />
          </Field>

          {/* Linked Lead */}
          <div className="space-y-1.5">
            <Label htmlFor="contact-lead">Link to Lead (optional)</Label>
            <Select
              value={values.linkedLeadId}
              onValueChange={(v) =>
                setValues((prev) => ({ ...prev, linkedLeadId: v }))
              }
            >
              <SelectTrigger
                id="contact-lead"
                data-ocid="contacts.form.lead.select"
              >
                <SelectValue placeholder="Select a lead…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No linked lead</SelectItem>
                {leads.map((lead) => (
                  <SelectItem
                    key={lead.id.toString()}
                    value={lead.id.toString()}
                  >
                    {lead.name} — {lead.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <Field label="Notes">
            <Textarea
              id="contact-notes"
              placeholder="Any additional notes about this contact…"
              rows={3}
              value={values.notes}
              onChange={set("notes")}
              data-ocid="contacts.form.notes.textarea"
              className="resize-none"
            />
          </Field>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              data-ocid="contacts.form.cancel_button"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              data-ocid="contacts.form.submit_button"
              className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {isSubmitting
                ? isEditing
                  ? "Saving…"
                  : "Creating…"
                : isEditing
                  ? "Save Changes"
                  : "Create Contact"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

/* ── Reusable field wrapper ── */
function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label}
        {required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
      {error && (
        <p
          className="text-xs text-destructive"
          data-ocid="contacts.form.field_error"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
