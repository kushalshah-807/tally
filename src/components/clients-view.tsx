"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import {
  createClientRecord,
  updateClient,
  deleteClient,
  type ActionState,
} from "@/app/(app)/actions";
import { useToast } from "@/lib/toast";
import type { Client } from "@/lib/types";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending} disabled={pending}>
      {pending ? "Saving…" : label}
    </Button>
  );
}

function ClientCard({ client }: { client: Client }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const updateWithId = updateClient.bind(null, client.id);
  const [state, formAction] = useActionState<ActionState, FormData>(updateWithId, {});
  const submitCount = useRef(0);

  useEffect(() => {
    if (submitCount.current === 0) return;
    if (state.error) {
      toast(state.error, "error");
    } else {
      setEditing(false);
      toast("Client updated", "success");
      router.refresh();
    }
  }, [state, router, toast]);

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteClient(client.id);
    if (result?.error) {
      toast(result.error, "error");
      setDeleting(false);
      setConfirming(false);
    } else {
      toast("Client removed", "success");
      router.refresh();
    }
  }

  if (editing) {
    return (
      <li className="border-accent/40 rounded-card border bg-surface p-5 shadow-card">
        <form
          action={(fd) => {
            submitCount.current += 1;
            formAction(fd);
          }}
          className="space-y-3"
        >
          <Input name="name" label="Name" defaultValue={client.name} required autoFocus />
          <Input
            name="company"
            label="Company (optional)"
            defaultValue={client.company ?? ""}
          />
          <Input
            name="email"
            type="email"
            label="Email (optional)"
            defaultValue={client.email ?? ""}
          />
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setEditing(false)}
            >
              Cancel
            </Button>
            <SubmitButton label="Save" />
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="group rounded-card border border-line bg-surface p-5 shadow-card transition-shadow hover:shadow-pop">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent-soft font-display text-accent">
          {client.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{client.name}</p>
          {client.company && (
            <p className="truncate text-sm text-muted">{client.company}</p>
          )}
          {client.email && <p className="truncate text-sm text-faint">{client.email}</p>}
        </div>
        <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-60">
          <button
            onClick={() => setEditing(true)}
            aria-label="Edit client"
            className="hover:bg-line/50 grid h-8 w-8 place-items-center rounded-lg text-faint transition-colors hover:text-ink"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 15 15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M10.5 2.5l2 2L5 12H3v-2L10.5 2.5z" />
            </svg>
          </button>

          {confirming ? (
            <span className="flex items-center gap-1.5">
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="h-8 rounded-lg px-2 text-xs font-medium text-danger transition-colors hover:bg-[#f7e4e0] disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="hover:bg-line/50 h-8 rounded-lg px-2 text-xs font-medium text-muted transition-colors"
              >
                Cancel
              </button>
            </span>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              aria-label="Delete client"
              className="grid h-8 w-8 place-items-center rounded-lg text-faint transition-colors hover:bg-[#f7e4e0] hover:text-danger"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 15 15"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden
              >
                <path d="M2.5 4h10M6 4V2.5h3V4M4.5 4l.5 8h5l.5-8" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

function AddClientForm({
  onClose,
  showCancel,
}: {
  onClose: () => void;
  showCancel: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [state, formAction] = useActionState<ActionState, FormData>(
    createClientRecord,
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);
  const submitCount = useRef(0);

  useEffect(() => {
    if (submitCount.current === 0) return;
    if (state.error) {
      toast(state.error, "error");
    } else {
      formRef.current?.reset();
      onClose();
      toast("Client added", "success");
      router.refresh();
    }
  }, [state, router, toast, onClose]);

  return (
    <form
      ref={formRef}
      action={(fd) => {
        submitCount.current += 1;
        formAction(fd);
      }}
      className="animate-scale-in rounded-card border border-line bg-surface p-6 shadow-card"
    >
      <h2 className="font-display text-lg">New client</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Input name="name" label="Name" placeholder="Jordan Avery" required autoFocus />
        <Input name="company" label="Company (optional)" placeholder="Avery Studio" />
        <Input
          name="email"
          type="email"
          label="Email (optional)"
          placeholder="jordan@studio.com"
          className="sm:col-span-2"
        />
      </div>
      {state.error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {state.error}
        </p>
      )}
      <div className="mt-5 flex justify-end gap-3">
        {showCancel && (
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        )}
        <SubmitButton label="Add client" />
      </div>
    </form>
  );
}

export function ClientsView({ clients }: { clients: Client[] }) {
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.company?.toLowerCase().includes(q) ?? false) ||
        (c.email?.toLowerCase().includes(q) ?? false),
    );
  }, [clients, query]);

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Clients</p>
          <h1 className="font-display text-3xl tracking-tight">Clients</h1>
        </div>
        {clients.length > 0 && !addOpen && (
          <Button onClick={() => setAddOpen(true)}>Add client</Button>
        )}
      </header>

      {clients.length > 0 && (
        <div className="mb-6">
          <div className="relative max-w-sm">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <circle cx="7" cy="7" r="4.5" />
              <path d="m11 11 3 3" strokeLinecap="round" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, company, or email…"
              className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </div>
        </div>
      )}

      {addOpen && (
        <div className="mb-6">
          <AddClientForm
            onClose={() => setAddOpen(false)}
            showCancel={clients.length > 0}
          />
        </div>
      )}

      {clients.length === 0 && !addOpen ? (
        <div className="rounded-card border border-line bg-surface p-10 text-center shadow-card">
          <p className="text-sm font-medium">No clients yet</p>
          <p className="mt-1 text-sm text-muted">
            Add your first client to start billing.
          </p>
          <Button className="mt-4" onClick={() => setAddOpen(true)}>
            Add client
          </Button>
        </div>
      ) : filtered.length === 0 && clients.length > 0 ? (
        <div className="rounded-card border border-line bg-surface p-10 text-center shadow-card">
          <p className="text-sm text-muted">No clients match that search.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <ClientCard key={c.id} client={c} />
          ))}
        </ul>
      )}
    </div>
  );
}
