import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Building2,
  Calendar,
  Clock,
  Edit2,
  Mail,
  Phone,
  StickyNote,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import { StatusBadge } from "../../components/CrmStatusBadge";
import { formatTimestamp, getLeadStatusLabel } from "../../types";
import type { Lead, LeadStatus } from "../../types";

interface LeadDetailProps {
  lead: Lead;
  onClose: () => void;
  onEdit: (lead: Lead) => void;
  onDelete: (id: bigint) => void;
}

function getStatusVariant(lead: Lead) {
  const key = Object.keys(lead.status)[0] as keyof LeadStatus;
  if (key === "new_") return "new" as const;
  if (key === "closedWon") return "won" as const;
  if (key === "closedLost") return "lost" as const;
  return key as "contacted" | "qualified" | "negotiating";
}

// Static mock activity log for a given lead
function mockActivity(lead: Lead) {
  const name = lead.name;
  return [
    {
      id: 1,
      icon: "status",
      text: "Lead created and assigned",
      time: formatTimestamp(lead.createdAt),
    },
    {
      id: 2,
      icon: "edit",
      text: `${name}'s status set to ${getLeadStatusLabel(lead.status)}`,
      time: formatTimestamp(lead.updatedAt),
    },
    {
      id: 3,
      icon: "note",
      text: "Notes updated with latest meeting details",
      time: formatTimestamp(lead.createdAt),
    },
  ];
}

interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function DetailRow({ icon, label, value }: DetailRowProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-sm text-foreground break-words">{value}</p>
      </div>
    </div>
  );
}

export default function LeadDetail({
  lead,
  onClose,
  onEdit,
  onDelete,
}: LeadDetailProps) {
  const activity = mockActivity(lead);

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        className="w-full sm:max-w-lg overflow-y-auto"
        data-ocid="leads.detail.sheet"
      >
        <SheetHeader className="mb-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-primary">
                    {lead.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <SheetTitle className="text-lg font-display font-bold truncate">
                    {lead.name}
                  </SheetTitle>
                  <p className="text-xs text-muted-foreground truncate">
                    {lead.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge
                  variant={getStatusVariant(lead)}
                  label={getLeadStatusLabel(lead.status)}
                />
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <TrendingUp className="w-3 h-3 text-chart-3" />
                  {lead.stage}
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0 shrink-0"
              data-ocid="leads.detail.close_button"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </SheetHeader>

        {/* Action Buttons */}
        <div className="flex gap-2 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(lead)}
            className="flex-1 gap-2"
            data-ocid="leads.detail.edit_button"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Edit Lead
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(lead.id)}
            className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
            data-ocid="leads.detail.delete_button"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </Button>
        </div>

        <Separator className="mb-6" />

        {/* Contact Info */}
        <div className="space-y-4 mb-6">
          <h3 className="text-sm font-semibold text-foreground">
            Contact Information
          </h3>
          <div className="space-y-3">
            <DetailRow
              icon={<Mail className="w-4 h-4 text-muted-foreground" />}
              label="Email"
              value={lead.email}
            />
            {lead.phone && (
              <DetailRow
                icon={<Phone className="w-4 h-4 text-muted-foreground" />}
                label="Phone"
                value={lead.phone}
              />
            )}
            <DetailRow
              icon={<Building2 className="w-4 h-4 text-muted-foreground" />}
              label="Company"
              value={lead.company}
            />
            <DetailRow
              icon={<TrendingUp className="w-4 h-4 text-chart-3" />}
              label="Pipeline Stage"
              value={lead.stage}
            />
            <DetailRow
              icon={<Calendar className="w-4 h-4 text-muted-foreground" />}
              label="Created"
              value={formatTimestamp(lead.createdAt)}
            />
            <DetailRow
              icon={<Clock className="w-4 h-4 text-muted-foreground" />}
              label="Last Updated"
              value={formatTimestamp(lead.updatedAt)}
            />
          </div>
        </div>

        {/* Notes */}
        {lead.notes && (
          <>
            <Separator className="mb-6" />
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-foreground mb-3">
                Notes
              </h3>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                  <StickyNote className="w-4 h-4 text-muted-foreground" />
                </div>
                <p className="text-sm text-foreground leading-relaxed break-words">
                  {lead.notes}
                </p>
              </div>
            </div>
          </>
        )}

        <Separator className="mb-6" />

        {/* Activity Log */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-4">
            Activity Log
          </h3>
          <div
            className="relative space-y-4"
            data-ocid="leads.detail.activity.list"
          >
            {activity.map((item, i) => (
              <div
                key={item.id}
                className="flex items-start gap-3"
                data-ocid={`leads.detail.activity.item.${i + 1}`}
              >
                <div className="relative">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    {item.icon === "status" && (
                      <TrendingUp className="w-3.5 h-3.5 text-primary" />
                    )}
                    {item.icon === "edit" && (
                      <Edit2 className="w-3.5 h-3.5 text-primary" />
                    )}
                    {item.icon === "note" && (
                      <StickyNote className="w-3.5 h-3.5 text-primary" />
                    )}
                  </div>
                  {i < activity.length - 1 && (
                    <div className="absolute left-1/2 top-7 -translate-x-1/2 w-px h-4 bg-border" />
                  )}
                </div>
                <div className="min-w-0 flex-1 pb-1">
                  <p className="text-sm text-foreground leading-snug">
                    {item.text}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
