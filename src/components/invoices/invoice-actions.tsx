"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { updateInvoiceStatus, deleteInvoice } from "@/app/(app)/actions";
import { useToast } from "@/lib/toast";
import type { InvoiceStatus } from "@/lib/types";

type PendingAction = "paid" | "sent" | "draft" | "delete" | null;

interface Props {
  id: string;
  status: InvoiceStatus;
}

export function InvoiceActions({ id, status }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(status);

  function setStatus(next: "draft" | "sent" | "paid") {
    setPendingAction(next);
    setOptimisticStatus(next);
    start(async () => {
      const result = await updateInvoiceStatus(id, next);
      setPendingAction(null);
      if (result.error) {
        toast(result.error, "error");
      } else {
        const label =
          next === "paid"
            ? "Marked as paid"
            : next === "sent"
              ? "Marked as sent"
              : "Reopened";
        toast(label, "success");
        router.refresh();
      }
    });
  }

  function handleDelete() {
    setPendingAction("delete");
    start(async () => {
      await deleteInvoice(id);
      setPendingAction(null);
    });
  }

  const busy = pendingAction !== null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {optimisticStatus !== "paid" && (
        <Button
          size="sm"
          disabled={busy}
          loading={pendingAction === "paid"}
          onClick={() => setStatus("paid")}
        >
          Mark as paid
        </Button>
      )}
      {optimisticStatus === "draft" && (
        <Button
          size="sm"
          variant="secondary"
          disabled={busy}
          loading={pendingAction === "sent"}
          onClick={() => setStatus("sent")}
        >
          Mark as sent
        </Button>
      )}
      {optimisticStatus === "paid" && (
        <Button
          size="sm"
          variant="secondary"
          disabled={busy}
          loading={pendingAction === "sent"}
          onClick={() => setStatus("sent")}
        >
          Reopen
        </Button>
      )}

      {confirming ? (
        <span className="flex items-center gap-2 text-sm">
          <span className="text-muted">Delete?</span>
          <Button
            size="sm"
            variant="danger"
            disabled={busy}
            loading={pendingAction === "delete"}
            onClick={handleDelete}
          >
            Yes, delete
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() => setConfirming(false)}
          >
            Cancel
          </Button>
        </span>
      ) : (
        <Button
          size="sm"
          variant="ghost"
          disabled={busy}
          onClick={() => setConfirming(true)}
        >
          Delete
        </Button>
      )}
    </div>
  );
}
