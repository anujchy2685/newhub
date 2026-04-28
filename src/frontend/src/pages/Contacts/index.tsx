import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Mail, Phone, Plus, Search, User2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useContacts, useDeleteContact } from "../../api/contacts";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Pagination } from "../../components/ui/CrmPagination";
import { notify } from "../../components/ui/Toast";
import { usePagination } from "../../hooks/usePagination";
import { formatTimestamp } from "../../types";
import type { Contact } from "../../types";
import ContactDetail from "./ContactDetail";
import ContactForm from "./ContactForm";

const PAGE_SIZE = 10;

export default function Contacts() {
  const { data: contacts = [], isLoading } = useContacts();
  const deleteContact = useDeleteContact();

  // URL query param state for search
  const [search, setSearch] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("q") ?? "";
  });

  const [deleteTarget, setDeleteTarget] = useState<bigint | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editContact, setEditContact] = useState<Contact | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  // Sync search to URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (search) params.set("q", search);
    else params.delete("q");
    const newUrl = `${window.location.pathname}${params.toString() ? `?${params}` : ""}`;
    window.history.replaceState(null, "", newUrl);
  }, [search]);

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase()),
  );

  const pagination = usePagination(filtered.length, PAGE_SIZE);
  const paginated = filtered.slice(
    Number(pagination.offset),
    Number(pagination.offset) + pagination.pageSize,
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteContact.mutateAsync(deleteTarget);
      notify.success("Contact deleted");
      if (selectedContact?.id === deleteTarget) setSelectedContact(null);
    } catch {
      notify.error("Failed to delete contact");
    }
    setDeleteTarget(null);
  };

  const handleEditOpen = (contact: Contact) => {
    setEditContact(contact);
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditContact(null);
  };

  return (
    <div className="space-y-6" data-ocid="contacts.page">
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Contacts
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {contacts.length} total contact{contacts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          onClick={() => {
            setEditContact(null);
            setFormOpen(true);
          }}
          data-ocid="contacts.add.primary_button"
          className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Contact
        </Button>
      </div>

      {/* Search bar */}
      <Card className="shadow-subtle">
        <CardContent className="py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, or company..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pagination.reset();
              }}
              data-ocid="contacts.search_input"
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Main content */}
      <div className={`flex gap-6 ${selectedContact ? "items-start" : ""}`}>
        {/* Table card */}
        <Card className="shadow-subtle flex-1 min-w-0">
          <CardHeader className="pb-0">
            <CardTitle className="text-base">
              {filtered.length} {search ? "matching " : ""}Contact
              {filtered.length !== 1 ? "s" : ""}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 mt-4">
            {isLoading ? (
              <div className="p-6 space-y-3" data-ocid="contacts.loading_state">
                {(["a", "b", "c", "d", "e"] as const).map((k) => (
                  <Skeleton key={k} className="h-14 w-full rounded-lg" />
                ))}
              </div>
            ) : paginated.length === 0 ? (
              <div
                className="p-16 flex flex-col items-center text-center"
                data-ocid="contacts.empty_state"
              >
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
                  <User2 className="w-7 h-7 text-muted-foreground" />
                </div>
                <p className="font-semibold text-foreground text-lg">
                  No contacts found
                </p>
                <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                  {search
                    ? "Try adjusting your search query"
                    : "Add your first contact to start building your network"}
                </p>
                {!search && (
                  <Button
                    onClick={() => {
                      setEditContact(null);
                      setFormOpen(true);
                    }}
                    className="mt-4 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                    data-ocid="contacts.empty_state.primary_button"
                  >
                    <Plus className="w-4 h-4" />
                    Add First Contact
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto" data-ocid="contacts.table">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Name
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">
                        Phone
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden lg:table-cell">
                        Company
                      </th>
                      <th className="text-right px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden sm:table-cell">
                        Last Contact
                      </th>
                      <th className="text-right px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden sm:table-cell">
                        Created
                      </th>
                      <th className="text-right px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((contact, i) => (
                      <ContactRow
                        key={contact.id.toString()}
                        contact={contact}
                        index={i + 1}
                        isSelected={selectedContact?.id === contact.id}
                        onClick={() =>
                          setSelectedContact(
                            selectedContact?.id === contact.id ? null : contact,
                          )
                        }
                        onEdit={() => handleEditOpen(contact)}
                        onDelete={() => setDeleteTarget(contact.id)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {filtered.length > pagination.pageSize && (
              <div className="px-6 py-4 border-t border-border">
                <Pagination
                  {...pagination}
                  total={filtered.length}
                  pageSize={pagination.pageSize}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Detail panel (inline expand) */}
        {selectedContact && (
          <ContactDetail
            contact={selectedContact}
            onEdit={() => handleEditOpen(selectedContact)}
            onDelete={() => setDeleteTarget(selectedContact.id)}
            onClose={() => setSelectedContact(null)}
          />
        )}
      </div>

      {/* New / Edit form */}
      <ContactForm
        open={formOpen}
        contact={editContact}
        onClose={handleFormClose}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Contact"
        description="This action cannot be undone. The contact will be permanently removed."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        isLoading={deleteContact.isPending}
      />
    </div>
  );
}

/* ── ContactRow ── */
interface ContactRowProps {
  contact: Contact;
  index: number;
  isSelected: boolean;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function ContactRow({
  contact,
  index,
  isSelected,
  onClick,
  onEdit,
  onDelete,
}: ContactRowProps) {
  return (
    <tr
      data-ocid={`contacts.item.${index}`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick();
      }}
      tabIndex={0}
      aria-selected={isSelected}
      className={`border-b border-border last:border-0 cursor-pointer transition-colors group ${
        isSelected
          ? "bg-primary/5 border-l-2 border-l-primary"
          : "hover:bg-muted/30"
      }`}
    >
      <td className="px-6 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-primary font-semibold text-xs">
              {contact.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {contact.name}
            </p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground min-w-0">
              <Mail className="w-3 h-3 shrink-0" />
              <span className="truncate">{contact.email}</span>
            </div>
          </div>
        </div>
      </td>
      <td className="px-6 py-4 hidden md:table-cell">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Phone className="w-3.5 h-3.5 shrink-0" />
          {contact.phone}
        </div>
      </td>
      <td className="px-6 py-4 hidden lg:table-cell">
        <div className="flex items-center gap-1.5 text-sm text-foreground">
          <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          {contact.company}
        </div>
      </td>
      <td className="px-6 py-4 text-right hidden sm:table-cell">
        <span className="text-xs text-muted-foreground">
          {formatTimestamp(contact.updatedAt)}
        </span>
      </td>
      <td className="px-6 py-4 text-right hidden sm:table-cell">
        <span className="text-xs text-muted-foreground">
          {formatTimestamp(contact.createdAt)}
        </span>
      </td>
      <td className="px-6 py-4 text-right">
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            data-ocid={`contacts.edit_button.${index}`}
            className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-smooth text-xs"
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            data-ocid={`contacts.delete_button.${index}`}
            className="text-destructive hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-smooth text-xs"
          >
            Delete
          </Button>
        </div>
      </td>
    </tr>
  );
}
