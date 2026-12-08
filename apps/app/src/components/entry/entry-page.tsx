"use client";

import { useEffect, useRef, useState } from "react";
import { HostEntryScreen } from "@/components/entry/host-entry-screen";
import { TenantEntryScreen } from "@/components/entry/tenant-entry-screen";
import { TenantWaitingScreen } from "@/components/entry/tenant-waiting-screen";
import { api } from "@/lib/api";
import {
  createDraftInventoryId,
  draftAsInventoryView,
  type DraftInventoryItem,
  isDraftInventoryId,
} from "@/lib/entry/draft-inventory";
import {
  confirmEntry,
  deliverKeys,
  loadInventory,
  readRememberedClaim,
  rememberOpenClaim,
  removeInventoryItem,
  submitDeliveryClaim,
  uploadInventoryAnnex,
  uploadInventoryPhoto,
} from "@/lib/entry/entry-actions";
import { entryErrorMessage } from "@/lib/entry/entry-messages";
import { entryPhase } from "@/lib/entry/entry-phase";
import type {
  DeliveryClaimView,
  EntryLease,
  InventoryItemView,
} from "@/lib/entry/entry-types";

type EntryPageProps = {
  lease: EntryLease;
  initialItems: InventoryItemView[];
  initialAnnexes: InventoryItemView[];
  reviewDeadline: string | null;
};

function revokeDraftPreviews(drafts: DraftInventoryItem[]) {
  for (const draft of drafts) {
    URL.revokeObjectURL(draft.previewUrl);
  }
}

export function EntryPage({
  lease: initial,
  initialItems,
  initialAnnexes,
  reviewDeadline,
}: EntryPageProps) {
  const [lease, setLease] = useState(initial);
  const [items, setItems] = useState(initialItems);
  const [drafts, setDrafts] = useState<DraftInventoryItem[]>([]);
  const [annexes, setAnnexes] = useState(initialAnnexes);
  const [deadline, setDeadline] = useState(reviewDeadline);
  const [claim, setClaim] = useState<DeliveryClaimView | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [addingAnnex, setAddingAnnex] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const draftsRef = useRef(drafts);
  draftsRef.current = drafts;

  useEffect(() => {
    setClaim(readRememberedClaim(lease.id));
  }, [lease.id]);

  useEffect(() => {
    return () => {
      revokeDraftPreviews(draftsRef.current);
    };
  }, []);

  const phase = entryPhase({
    role: lease.role,
    status: lease.status,
    hasOpenClaim: Boolean(claim),
    claiming,
  });
  const hostItems = [...items, ...drafts.map(draftAsInventoryView)];

  async function refreshLease() {
    const response = await api.leases[":id"].$get({ param: { id: lease.id } });

    if (response.ok) {
      setLease((await response.json()) as EntryLease);
    }
  }

  async function refreshInventory() {
    const inventory = await loadInventory(api, lease.id);

    if (inventory !== "unauthorized" && inventory !== "not_found") {
      setItems(inventory.entry);
      setAnnexes(inventory.annexes);
      setDeadline(inventory.reviewDeadline);
    }
  }

  async function handleAddAnnex(input: { space: string; note: string; file: File }) {
    setBusy(true);
    setError(null);

    const result = await uploadInventoryAnnex(api, lease.id, input);

    if (result.status !== "ok") {
      setError(entryErrorMessage(result.code));
      setBusy(false);
      return;
    }

    setAnnexes((current) => [...current, result.item]);
    setAddingAnnex(false);
    setBusy(false);
  }

  async function handleAddItem(input: { space: string; note: string; file: File }) {
    setError(null);
    setDrafts((current) => [
      ...current,
      {
        localId: createDraftInventoryId(),
        space: input.space,
        note: input.note,
        file: input.file,
        previewUrl: URL.createObjectURL(input.file),
      },
    ]);
  }

  async function handleRemoveItem(itemId: string) {
    setError(null);

    if (isDraftInventoryId(itemId)) {
      setDrafts((current) => {
        const removed = current.find((draft) => draft.localId === itemId);

        if (removed) {
          URL.revokeObjectURL(removed.previewUrl);
        }

        return current.filter((draft) => draft.localId !== itemId);
      });
      return;
    }

    setBusy(true);

    const result = await removeInventoryItem(api, lease.id, itemId);

    if (result.status !== "ok") {
      setError(entryErrorMessage(result.code));
      setBusy(false);
      return;
    }

    setItems((current) => current.filter((item) => item.id !== itemId));
    setBusy(false);
  }

  async function handleRegisterDelivery() {
    setBusy(true);
    setError(null);

    try {
      const pendingDrafts = [...drafts];

      for (const draft of pendingDrafts) {
        const uploaded = await uploadInventoryPhoto(api, lease.id, {
          space: draft.space,
          note: draft.note,
          file: draft.file,
        });

        if (uploaded.status !== "ok") {
          setError(entryErrorMessage(uploaded.code));
          setBusy(false);
          return;
        }

        URL.revokeObjectURL(draft.previewUrl);
        setItems((current) => [...current, uploaded.item]);
        setDrafts((current) => current.filter((item) => item.localId !== draft.localId));
      }

      const result = await deliverKeys(api, lease.id);

      if (result.status !== "ok") {
        setError(entryErrorMessage(result.code));
        setBusy(false);
        return;
      }

      await refreshLease();
      await refreshInventory();
      setBusy(false);
    } catch (caught) {
      setError(entryErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  async function handleConfirm() {
    setBusy(true);
    setError(null);

    try {
      const result = await confirmEntry(api, lease.id);

      if (result.status !== "ok") {
        setError(entryErrorMessage(result.code));
        setBusy(false);
        return;
      }

      await refreshLease();
      setBusy(false);
    } catch (caught) {
      setError(entryErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  async function handleSubmitClaim(input: { description: string; files: File[] }) {
    setBusy(true);
    setError(null);

    try {
      const result = await submitDeliveryClaim(api, lease.id, input);

      if (result.status !== "ok") {
        setError(entryErrorMessage(result.code));
        setBusy(false);
        return;
      }

      rememberOpenClaim(lease.id, result.claim);
      setClaim(result.claim);
      setClaiming(false);
      setBusy(false);
    } catch (caught) {
      setError(entryErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  if (lease.role === "host") {
    if (phase !== "host_register" && phase !== "host_waiting") {
      return (
        <HostEntryScreen
          lease={lease}
          phase="host_waiting"
          items={hostItems}
          busy={busy}
          error={error}
          onAddItem={handleAddItem}
          onRemoveItem={handleRemoveItem}
          onRegisterDelivery={handleRegisterDelivery}
        />
      );
    }

    return (
      <HostEntryScreen
        lease={lease}
        phase={phase}
        items={hostItems}
        busy={busy}
        error={error}
        onAddItem={handleAddItem}
        onRemoveItem={handleRemoveItem}
        onRegisterDelivery={handleRegisterDelivery}
      />
    );
  }

  if (phase === "tenant_waiting_keys") {
    return <TenantWaitingScreen lease={lease} />;
  }

  const tenantPhase =
    phase === "host_register" || phase === "host_waiting" ? "tenant_review" : phase;

  return (
    <TenantEntryScreen
      lease={lease}
      phase={tenantPhase}
      items={items}
      annexes={annexes}
      reviewDeadline={deadline}
      claim={claim}
      busy={busy}
      error={error}
      addingAnnex={addingAnnex}
      onConfirm={handleConfirm}
      onOpenClaim={() => {
        setError(null);
        setAddingAnnex(false);
        setClaiming(true);
      }}
      onCancelClaim={() => setClaiming(false)}
      onSubmitClaim={handleSubmitClaim}
      onOpenAnnex={() => {
        setError(null);
        setClaiming(false);
        setAddingAnnex(true);
      }}
      onCancelAnnex={() => setAddingAnnex(false)}
      onSubmitAnnex={handleAddAnnex}
    />
  );
}
