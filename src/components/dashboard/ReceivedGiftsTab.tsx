"use client";

import { useState } from "react";
import { Gift, Plus, Trash2, ShieldCheck, Pencil, Check, X } from "lucide-react";
import type { DashboardReceivedGift } from "./types";

interface ReceivedGiftsTabProps {
  weddingId: string;
  showNames: boolean;
  gifts: DashboardReceivedGift[];
  onRefresh: () => Promise<void>;
}

export function ReceivedGiftsTab({
  weddingId,
  showNames,
  gifts,
  onRefresh,
}: ReceivedGiftsTabProps) {
  const [itemName, setItemName] = useState("");
  const [givenBy, setGivenBy] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editItem, setEditItem] = useState("");
  const [editBy, setEditBy] = useState("");
  const [editNote, setEditNote] = useState("");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!itemName.trim() || !givenBy.trim()) {
      setError("Please enter both the item name and who gave it.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/weddings/${weddingId}/received`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemName: itemName.trim(),
          givenBy: givenBy.trim(),
          note: note.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not add gift.");
        return;
      }
      setItemName("");
      setGivenBy("");
      setNote("");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveEdit(giftId: string) {
    const res = await fetch(`/api/weddings/${weddingId}/received/${giftId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemName: editItem.trim(),
        givenBy: editBy.trim(),
        note: editNote.trim(),
      }),
    });
    if (res.ok) {
      setEditingId(null);
      await onRefresh();
    }
  }

  async function handleDelete(giftId: string) {
    const res = await fetch(`/api/weddings/${weddingId}/received/${giftId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
    }
  }

  return (
    <div className="space-y-5">
      {/* Add Form */}
      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-3xl border border-[#1A1714]/12 bg-white p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1A1714]">
              Gifts already received
            </h2>
            <p className="mt-0.5 text-sm text-[#5A5348]">
              Add items you’ve already received (at roka, sagai, or early visits) so guests avoid buying the fifth mixer!
            </p>
          </div>
          <Gift className="hidden h-6 w-6 shrink-0 text-[#8A6D1F] sm:block" />
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 text-xs text-[#5A5348]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#2F6B3A]" />
          <span>
            {showNames
              ? "Guest names are ON: guests see both item names and who gave them (notes stay private)."
              : "Guest names are OFF: guests only see item names — giver names & notes stay private here."}
          </span>
        </div>

        {error && (
          <p className="rounded-xl bg-[#1A1714]/10 px-3 py-2 text-xs font-medium text-[#5A5348]">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Item (e.g., Silver Dinner Set)"
            maxLength={100}
            className="min-h-[46px] rounded-xl border border-[#1A1714]/15 bg-white px-3.5 text-sm text-[#1A1714]"
          />
          <input
            type="text"
            value={givenBy}
            onChange={(e) => setGivenBy(e.target.value)}
            placeholder="Given by (e.g., Bua & Fufaji)"
            maxLength={80}
            className="min-h-[46px] rounded-xl border border-[#1A1714]/15 bg-white px-3.5 text-sm text-[#1A1714]"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional private note"
            maxLength={200}
            className="min-h-[46px] rounded-xl border border-[#1A1714]/15 bg-white px-3.5 text-sm text-[#1A1714]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1A1714] px-5 text-sm font-semibold text-white hover:bg-[#1A1714] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Adding..." : "Add to received list"}
        </button>
      </form>

      {/* Existing List */}
      <div className="rounded-3xl border border-[#1A1714]/12 bg-white">
        {gifts.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-[#5A5348]">
            No items added yet. Guests currently see “Nothing yet, so anything you choose will be wonderful.”
          </div>
        ) : (
          <ul className="divide-y divide-[#1A1714]/10">
            {gifts.map((gift) => {
              const isEditing = editingId === gift.id;
              return (
                <li key={gift.id} className="p-4 sm:px-6">
                  {isEditing ? (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={editItem}
                        onChange={(e) => setEditItem(e.target.value)}
                        className="min-h-[40px] flex-1 rounded-xl border border-[#1A1714]/15 px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={editBy}
                        onChange={(e) => setEditBy(e.target.value)}
                        className="min-h-[40px] flex-1 rounded-xl border border-[#1A1714]/15 px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder="Note"
                        className="min-h-[40px] flex-1 rounded-xl border border-[#1A1714]/15 px-3 text-sm"
                      />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(gift.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2F6B3A] text-white"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1A1714]/15 text-[#5A5348]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-base font-semibold text-[#1A1714]">
                          {gift.itemName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5A5348]">
                          Given by <strong className="text-[#1A1714]">{gift.givenBy}</strong>
                          {gift.note ? ` · ${gift.note}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(gift.id);
                            setEditItem(gift.itemName);
                            setEditBy(gift.givenBy);
                            setEditNote(gift.note ?? "");
                          }}
                          aria-label="Edit gift"
                          className="rounded-lg p-2 text-[#5A5348] hover:bg-white hover:text-[#1A1714]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(gift.id)}
                          aria-label="Remove gift"
                          className="rounded-lg p-2 text-[#5A5348] hover:bg-white hover:text-[#8A6D1F]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
