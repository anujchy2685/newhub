import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  Calendar,
  Edit2,
  ExternalLink,
  Link2,
  Mail,
  MapPin,
  Phone,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";
import { useLeads } from "../../api/leads";
import { formatTimestamp } from "../../types";
import type { Contact } from "../../types";

interface ContactDetailProps {
  contact: Contact;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function ContactDetail({
  contact,
  onEdit,
  onDelete,
  onClose,
}: ContactDetailProps) {
  const { data: leads = [] } = useLeads();
  const linkedLead = contact.linkedLeadId
    ? leads.find((l) => l.id === contact.linkedLeadId)
    : null;

  const initials = contact.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Card
      className="shadow-subtle w-80 shrink-0 sticky top-6"
      data-ocid="contacts.detail.panel"
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Contact Detail
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close detail panel"
            data-ocid="contacts.detail.close_button"
            className="-mt-1 -mr-1 h-7 w-7 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Avatar + Name */}
        <div className="flex flex-col items-center text-center gap-2 py-2">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-primary font-bold text-xl">{initials}</span>
          </div>
          <div>
            <p className="font-semibold text-foreground text-base">
              {contact.name}
            </p>
            <p className="text-sm text-muted-foreground">{contact.company}</p>
          </div>
        </div>

        <Separator />

        {/* Info fields */}
        <div className="space-y-3">
          <DetailRow icon={<Mail className="w-4 h-4" />} label="Email">
            <a
              href={`mailto:${contact.email}`}
              className="text-sm text-primary hover:underline truncate min-w-0"
            >
              {contact.email}
            </a>
          </DetailRow>

          <DetailRow icon={<Phone className="w-4 h-4" />} label="Phone">
            <a
              href={`tel:${contact.phone}`}
              className="text-sm text-foreground hover:text-primary transition-colors"
            >
              {contact.phone}
            </a>
          </DetailRow>

          <DetailRow icon={<Building2 className="w-4 h-4" />} label="Company">
            <span className="text-sm text-foreground">{contact.company}</span>
          </DetailRow>

          {contact.address && (
            <DetailRow icon={<MapPin className="w-4 h-4" />} label="Address">
              <span className="text-sm text-foreground break-words">
                {contact.address}
              </span>
            </DetailRow>
          )}

          {linkedLead && (
            <DetailRow icon={<Link2 className="w-4 h-4" />} label="Linked Lead">
              <div className="flex items-center gap-1.5 min-w-0">
                <Badge
                  variant="secondary"
                  className="text-xs truncate max-w-[120px]"
                >
                  {linkedLead.name}
                </Badge>
                <ExternalLink className="w-3 h-3 text-muted-foreground shrink-0" />
              </div>
            </DetailRow>
          )}
        </div>

        {/* Notes */}
        {contact.notes && (
          <>
            <Separator />
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <StickyNote className="w-3.5 h-3.5" />
                <span className="text-xs font-medium uppercase tracking-wide">
                  Notes
                </span>
              </div>
              <p className="text-sm text-foreground leading-relaxed bg-muted/30 rounded-lg p-3">
                {contact.notes}
              </p>
            </div>
          </>
        )}

        {/* Activity log */}
        <Separator />
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-3">
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-xs font-medium uppercase tracking-wide">
              Activity
            </span>
          </div>

          <ActivityItem
            label="Contact created"
            timestamp={formatTimestamp(contact.createdAt)}
            color="bg-primary"
          />
          {contact.updatedAt !== contact.createdAt && (
            <ActivityItem
              label="Last updated"
              timestamp={formatTimestamp(contact.updatedAt)}
              color="bg-accent"
            />
          )}
          {linkedLead && (
            <ActivityItem
              label={`Linked to lead "${linkedLead.name}"`}
              timestamp={formatTimestamp(contact.updatedAt)}
              color="bg-chart-3"
            />
          )}
        </div>

        {/* Actions */}
        <Separator />
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onEdit}
            data-ocid="contacts.detail.edit_button"
            className="flex-1 gap-1.5"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onDelete}
            data-ocid="contacts.detail.delete_button"
            className="flex-1 gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Sub-components ── */

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 min-w-0">
      <div className="text-muted-foreground mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
        {children}
      </div>
    </div>
  );
}

function ActivityItem({
  label,
  timestamp,
  color,
}: {
  label: string;
  timestamp: string;
  color: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="relative mt-1.5 shrink-0">
        <div className={`w-2 h-2 rounded-full ${color}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{timestamp}</p>
      </div>
    </div>
  );
}
