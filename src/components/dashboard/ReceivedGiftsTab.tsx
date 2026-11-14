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
        className="space-y-4 rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
              Gifts already received
            </h2>
            <p className="mt-0.5 text-sm text-[#EEE7DA]/70">
              Add items you’ve already received (at roka, sagai, or early visits) so guests avoid buying the fifth mixer!
            </p>
          </div>
          <Gift className="hidden h-6 w-6 shrink-0 text-[#B7A991] sm:block" />
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-[#FAF7F0]/[0.06] px-3.5 py-2.5 text-xs text-[#EEE7DA]/70">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#A9BC96]" />
          <span>
            {showNames
              ? "Guest names are ON: guests see both item names and who gave them (notes stay private)."
              : "Guest names are OFF: guests only see item names — giver names & notes stay private here."}
          </span>
        </div>

        {error && (
          <p className="rounded-xl bg-[#85866B]/10 px-3 py-2 text-xs font-medium text-[#CFD0B8]">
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
            className="min-h-[46px] rounded-xl border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] px-3.5 text-sm text-[#FAF7F0]"
          />
          <input
            type="text"
            value={givenBy}
            onChange={(e) => setGivenBy(e.target.value)}
            placeholder="Given by (e.g., Bua & Fufaji)"
            maxLength={80}
            className="min-h-[46px] rounded-xl border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] px-3.5 text-sm text-[#FAF7F0]"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional private note"
            maxLength={200}
            className="min-h-[46px] rounded-xl border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] px-3.5 text-sm text-[#FAF7F0]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#85866B] px-5 text-sm font-semibold text-white hover:bg-[#696B55] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Adding..." : "Add to received list"}
        </button>
      </form>

      {/* Existing List */}
      <div className="rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05]">
        {gifts.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-[#EEE7DA]/70">
            No items added yet. Guests currently see “Nothing yet, so anything you choose will be wonderful.”
          </div>
        ) : (
          <ul className="divide-y divide-[#FAF7F0]/10">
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
                        className="min-h-[40px] flex-1 rounded-xl border border-[#FAF7F0]/15 px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={editBy}
                        onChange={(e) => setEditBy(e.target.value)}
                        className="min-h-[40px] flex-1 rounded-xl border border-[#FAF7F0]/15 px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder="Note"
                        className="min-h-[40px] flex-1 rounded-xl border border-[#FAF7F0]/15 px-3 text-sm"
                      />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(gift.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6F7D5C] text-white"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#FAF7F0]/15 text-[#EEE7DA]/70"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-base font-semibold text-[#FAF7F0]">
                          {gift.itemName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#EEE7DA]/70">
                          Given by <strong className="text-[#FAF7F0]">{gift.givenBy}</strong>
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
                          className="rounded-lg p-2 text-[#EEE7DA]/55 hover:bg-[#FAF7F0]/[0.1] hover:text-[#FAF7F0]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(gift.id)}
                          aria-label="Remove gift"
                          className="rounded-lg p-2 text-[#EEE7DA]/55 hover:bg-[#FAF7F0]/[0.1] hover:text-[#B7A991]"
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
