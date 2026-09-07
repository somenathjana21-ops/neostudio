"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { type SurfaceKey, SURFACES } from "@/lib/shared/palette";
import type { ClientRow } from "@/lib/server/clients";
import {
  createClientAction,
  updateClientAction,
  archiveClientAction,
  hardDeleteClientAction,
} from "@/lib/server/actions/clients";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

interface ClientsClientProps {
  initialClients: ClientRow[];
  isAdmin: boolean;
}

const STATUS_OPTIONS = [
  { value: "lead", label: "Lead" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
  { value: "archived", label: "Archived" },
];

const ACCENT_OPTIONS = [
  { value: "acid", label: "Acid (Lime)" },
  { value: "bubble", label: "Bubble (Pink)" },
  { value: "aqua", label: "Aqua (Cyan)" },
  { value: "lemon", label: "Lemon (Yellow)" },
  { value: "electric", label: "Electric (Blue)" },
  { value: "flare", label: "Flare (Orange)" },
  { value: "violet", label: "Violet (Purple)" },
];

export function ClientsClient({ initialClients, isAdmin }: ClientsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isPending, startTransition] = useTransition();

  // Create Modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<{
    name: string;
    company: string;
    contactEmail: string;
    status: ClientRow["status"];
    accentColor: string;
    notes: string;
  }>({
    name: "",
    company: "",
    contactEmail: "",
    status: "active",
    accentColor: "acid",
    notes: "",
  });
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit Modal state
  const [editingClient, setEditingClient] = useState<ClientRow | null>(null);
  const [editForm, setEditForm] = useState<{
    name: string;
    company: string;
    contactEmail: string;
    status: ClientRow["status"];
    accentColor: string;
    notes: string;
  }>({
    name: "",
    company: "",
    contactEmail: "",
    status: "active",
    accentColor: "acid",
    notes: "",
  });
  const [editError, setEditError] = useState<string | null>(null);

  // Delete Modal state (Admin only)
  const [deletingClient, setDeletingClient] = useState<ClientRow | null>(null);
  const [confirmDeleteName, setConfirmDeleteName] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Filtering
  const filteredClients = initialClients.filter((client) => {
    const matchesStatus =
      statusFilter === "all" ? true : client.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      client.name.toLowerCase().includes(q) ||
      (client.company && client.company.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    startTransition(async () => {
      const res = await createClientAction(createForm);
      if (!res.ok) {
        setCreateError(res.error);
      } else {
        setIsCreateOpen(false);
        setCreateForm({
          name: "",
          company: "",
          contactEmail: "",
          status: "active",
          accentColor: "acid",
          notes: "",
        });
      }
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;
    setEditError(null);

    startTransition(async () => {
      const res = await updateClientAction(editingClient.id, editForm);
      if (!res.ok) {
        setEditError(res.error);
      } else {
        setEditingClient(null);
      }
    });
  };

  const handleArchive = async (clientId: string) => {
    if (!confirm("Are you sure you want to archive this client?")) return;
    startTransition(async () => {
      await archiveClientAction(clientId);
    });
  };

  const handleDeleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deletingClient) return;
    setDeleteError(null);

    startTransition(async () => {
      const res = await hardDeleteClientAction(
        deletingClient.id,
        confirmDeleteName
      );
      if (!res.ok) {
        setDeleteError(res.error);
      } else {
        setDeletingClient(null);
        setConfirmDeleteName("");
      }
    });
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b-[3px] border-[var(--ink)] pb-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 flex-1 max-w-2xl">
          <div className="flex-1">
            <Field
              id="client-search"
              aria-label="Search by client or company"
              placeholder="Search by client or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="w-full sm:w-48">
            <Select
              id="status-filter"
              aria-label="Filter by client status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[{ value: "all", label: "Status: All" }, ...STATUS_OPTIONS]}
            />
          </div>
        </div>

        <Button
          variant="solid"
          surface="acid"
          onClick={() => setIsCreateOpen(true)}
        >
          + NEW CLIENT
        </Button>
      </div>

      {/* Clients Grid */}
      {filteredClients.length === 0 ? (
        <EmptyState
          title="No Clients Found"
          description="No clients match your filter criteria. Create a new client to initiate a workspace."
          actionLabel="+ Create Client"
          onAction={() => setIsCreateOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredClients.map((client) => {
            const surfaceKey = (client.accent_color in SURFACES
              ? client.accent_color
              : "acid") as SurfaceKey;

            return (
              <Card
                key={client.id}
                surface="paper"
                shadow="md"
                className="flex flex-col justify-between relative group border-[3px] border-[var(--ink)]"
              >
                {/* Accent band on card top */}
                <div
                  style={{ backgroundColor: `var(--${surfaceKey})` }}
                  className="h-3 w-full absolute top-0 left-0 border-b-[2px] border-[var(--ink)]"
                />

                <div className="flex flex-col gap-3 pt-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2
                        style={{ fontFamily: "var(--font-display)" }}
                        className="text-2xl uppercase tracking-tight"
                      >
                        {client.name}
                      </h2>
                      {client.company && (
                        <p className="font-mono text-xs text-[var(--smoke)] uppercase">
                          {client.company}
                        </p>
                      )}
                    </div>

                    <Tag
                      surface={client.status === "active" ? "acid" : "paper"}
                      size="sm"
                    >
                      {client.status}
                    </Tag>
                  </div>

                  {client.contact_email && (
                    <p className="font-mono text-xs text-[var(--ink)] opacity-80">
                      ✉ {client.contact_email}
                    </p>
                  )}

                  {client.notes && (
                    <p className="font-body text-xs text-[var(--smoke)] line-clamp-2 mt-1">
                      {client.notes}
                    </p>
                  )}
                </div>

                {/* Actions bottom bar */}
                <div className="flex items-center justify-between border-t-[2px] border-[var(--ink)] pt-4 mt-6">
                  <Link
                    href={`/panel/clients/${client.id}`}
                    className="font-mono text-xs uppercase font-bold text-[var(--electric)] hover:underline flex items-center min-h-[44px]"
                  >
                    Open Vault →
                  </Link>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingClient(client);
                        setEditForm({
                          name: client.name,
                          company: client.company || "",
                          contactEmail: client.contact_email || "",
                          status: client.status,
                          accentColor: client.accent_color,
                          notes: client.notes || "",
                        });
                      }}
                    >
                      EDIT
                    </Button>

                    {client.status !== "archived" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleArchive(client.id)}
                      >
                        ARCHIVE
                      </Button>
                    )}

                    {isAdmin && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setDeletingClient(client);
                          setConfirmDeleteName("");
                          setDeleteError(null);
                        }}
                      >
                        <span className="text-[var(--flare)]">DELETE</span>
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Client Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Client Workspace"
      >
        <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4">
          <Field
            id="create-name"
            label="Client or Brand Name"
            required
            value={createForm.name}
            onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
            placeholder="Acme Collective"
          />

          <Field
            id="create-company"
            label="Company (Optional)"
            value={createForm.company}
            onChange={(e) => setCreateForm({ ...createForm, company: e.target.value })}
            placeholder="Acme Global Inc."
          />

          <Field
            id="create-email"
            label="Contact Email"
            type="email"
            value={createForm.contactEmail}
            onChange={(e) => setCreateForm({ ...createForm, contactEmail: e.target.value })}
            placeholder="client@acme.com"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              id="create-status"
              label="Status"
              value={createForm.status}
              onChange={(e) =>
                setCreateForm({
                  ...createForm,
                  status: e.target.value as ClientRow["status"],
                })
              }
              options={STATUS_OPTIONS}
            />

            <Select
              id="create-accent"
              label="Card Accent Color"
              value={createForm.accentColor}
              onChange={(e) => setCreateForm({ ...createForm, accentColor: e.target.value })}
              options={ACCENT_OPTIONS}
            />
          </div>

          <Textarea
            id="create-notes"
            label="Initial Brief / Notes"
            rows={3}
            value={createForm.notes}
            onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })}
            placeholder="Scope, goals, or preliminary discussions..."
          />

          {createError && (
            <p role="alert" className="font-mono text-xs font-bold text-[var(--flare)]">
              {createError}
            </p>
          )}

          <div className="flex justify-end gap-3 mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="solid"
              surface="acid"
              size="sm"
              disabled={isPending}
            >
              {isPending ? "CREATING..." : "CREATE WORKSPACE"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Client Modal */}
      <Modal
        isOpen={Boolean(editingClient)}
        onClose={() => setEditingClient(null)}
        title="Edit Client Workspace"
      >
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
          <Field
            id="edit-name"
            label="Client or Brand Name"
            required
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
          />

          <Field
            id="edit-company"
            label="Company"
            value={editForm.company}
            onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
          />

          <Field
            id="edit-email"
            label="Contact Email"
            type="email"
            value={editForm.contactEmail}
            onChange={(e) => setEditForm({ ...editForm, contactEmail: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              id="edit-status"
              label="Status"
              value={editForm.status}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  status: e.target.value as ClientRow["status"],
                })
              }
              options={STATUS_OPTIONS}
            />

            <Select
              id="edit-accent"
              label="Card Accent Color"
              value={editForm.accentColor}
              onChange={(e) => setEditForm({ ...editForm, accentColor: e.target.value })}
              options={ACCENT_OPTIONS}
            />
          </div>

          <Textarea
            id="edit-notes"
            label="Notes"
            rows={3}
            value={editForm.notes}
            onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
          />

          {editError && (
            <p role="alert" className="font-mono text-xs font-bold text-[var(--flare)]">
              {editError}
            </p>
          )}

          <div className="flex justify-end gap-3 mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditingClient(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="solid"
              surface="acid"
              size="sm"
              disabled={isPending}
            >
              {isPending ? "SAVING..." : "SAVE CHANGES"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Hard Delete Confirmation Modal (Admin Only) */}
      <Modal
        isOpen={Boolean(deletingClient)}
        onClose={() => setDeletingClient(null)}
        title="Confirm Permanent Deletion"
        surface="paper"
      >
        <form onSubmit={handleDeleteSubmit} className="flex flex-col gap-4 font-mono text-xs">
          <div className="p-3 bg-[var(--flare)] text-[var(--ink)] font-bold border-[3px] border-[var(--ink)]">
            WARNING: Hard delete removes this client and their entire vault permanently. This action cannot be undone.
          </div>

          <p>
            To confirm deletion, type the exact client name{" "}
            <span className="font-bold text-sm text-[var(--ink)] bg-[var(--lemon)] px-1.5 py-0.5">
              {deletingClient?.name}
            </span>{" "}
            below:
          </p>

          <Field
            id="confirm-delete-name"
            label="Exact Client Name"
            required
            value={confirmDeleteName}
            onChange={(e) => setConfirmDeleteName(e.target.value)}
            placeholder={deletingClient?.name}
          />

          {deleteError && (
            <p role="alert" className="font-bold text-[var(--flare)]">
              {deleteError}
            </p>
          )}

          <div className="flex justify-end gap-3 mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDeletingClient(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="solid"
              surface="flare"
              size="sm"
              disabled={
                isPending ||
                confirmDeleteName.trim().toLowerCase() !==
                  deletingClient?.name.trim().toLowerCase()
              }
            >
              {isPending ? "DELETING..." : "PERMANENTLY DELETE"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
