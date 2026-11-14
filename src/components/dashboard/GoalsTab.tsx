"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { formatINR } from "@/lib/format";
import { GOAL_TEMPLATES, IMAGE_PRESETS, type GoalTemplate } from "@/lib/templates";
import { ImagePicker } from "@/components/ImagePicker";
import type { DashboardGoal } from "./types";

interface GoalsTabProps {
  weddingId: string;
  goals: DashboardGoal[];
  onRefresh: () => Promise<void>;
}

interface GoalFormState {
  id: string | null;
  title: string;
  description: string;
  type: "contribution" | "item" | "open";
  targetAmount: string;
  image: string | null;
  allowOverfund: boolean;
}

export function GoalsTab({ weddingId, goals, onRefresh }: GoalsTabProps) {
  const [formState, setFormState] = useState<GoalFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteGoal, setConfirmDeleteGoal] = useState<DashboardGoal | null>(
    null
  );

  function openNewFromTemplate(tpl: GoalTemplate) {
    if (goals.length >= 8) {
      setError("You can have up to 8 active goals on your page.");
      return;
    }
    setError(null);
    setFormState({
      id: null,
      title: tpl.title,
      description: tpl.description,
      type: tpl.type,
      targetAmount: tpl.targetAmount ? String(tpl.targetAmount) : "",
      image: tpl.image || null,
      allowOverfund: false,
    });
  }

  function openEdit(goal: DashboardGoal) {
    setError(null);
    setFormState({
      id: goal.id,
      title: goal.title,
      description: goal.description,
      type:
        goal.type === "item" || goal.type === "open" ? goal.type : "contribution",
      targetAmount: goal.targetAmount ? String(goal.targetAmount) : "",
      image: goal.image,
      allowOverfund: goal.allowOverfund,
    });
  }

  async function handleSaveGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!formState) return;
    setError(null);

    if (!formState.title.trim()) {
      setError("Goal title is required.");
      return;
    }

    if (
      formState.type === "contribution" &&
      (!formState.targetAmount || Number(formState.targetAmount) < 500)
    ) {
      setError("Please enter a target amount of at least ₹500.");
      return;
    }

    setSaving(true);
    try {
      const url = formState.id
        ? `/api/weddings/${weddingId}/goals/${formState.id}`
        : `/api/weddings/${weddingId}/goals`;
      const method = formState.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formState.title.trim(),
          description: formState.description.trim(),
          type: formState.type,
          targetAmount:
            formState.type === "contribution"
              ? Number(formState.targetAmount)
              : null,
          image: formState.image,
          allowOverfund: formState.allowOverfund,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not save goal.");
        return;
      }

      setFormState(null);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function patchGoal(goalId: string, payload: Record<string, unknown>) {
    setBusyId(goalId);
    try {
      const res = await fetch(`/api/weddings/${weddingId}/goals/${goalId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function deleteGoal(goalId: string) {
    setBusyId(goalId);
    try {
      const res = await fetch(`/api/weddings/${weddingId}/goals/${goalId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setConfirmDeleteGoal(null);
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header + Template Quick Add */}
      <div className="rounded-3xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.05] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
              Your wedding goals ({goals.length}/8)
            </h2>
            <p className="mt-0.5 text-sm text-[#EEE7DA]/70">
              Edit goals, mark a goal as fully funded, hide it temporarily, or add a new one.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {GOAL_TEMPLATES.map((tpl) => (
            <button
              key={tpl.key}
              type="button"
              disabled={goals.length >= 8}
              onClick={() => openNewFromTemplate(tpl)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] px-3.5 text-xs font-semibold text-[#FAF7F0] transition hover:border-[#85866B] hover:bg-[#85866B]/5 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5 text-[#B7A991]" />
              {tpl.chipLabel}
            </button>
          ))}
        </div>

        {error && !formState && (
          <p className="mt-3 rounded-xl bg-[#85866B]/10 px-3 py-2 text-xs font-medium text-[#CFD0B8]">
            {error}
          </p>
        )}
      </div>

      {/* Goals Cards */}
      <div className="space-y-4">
        {goals.map((goal) => {
          const isBusy = busyId === goal.id;
          const isHidden = goal.status === "hidden";
          const isFunded = goal.status === "funded" || goal.displayStatus === "funded";

          return (
            <div
              key={goal.id}
              className={`rounded-3xl border bg-[#FAF7F0]/[0.05] p-5 transition ${
                isHidden ? "border-dashed border-[#FAF7F0]/20 opacity-75" : "border-[#FAF7F0]/12"
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row">
                {goal.image ? (
                  <img
                    src={goal.image}
                    alt={goal.title}
                    className="h-28 w-full shrink-0 rounded-2xl object-cover sm:h-24 sm:w-32"
                  />
                ) : (
                  <div className="flex h-24 w-full shrink-0 items-center justify-center rounded-2xl bg-[#FAF7F0]/[0.06] text-[#EEE7DA]/55 sm:w-32">
                    <Sparkles className="h-6 w-6" />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-[#FAF7F0]">{goal.title}</h3>
                    <span className="rounded-full bg-[#FAF7F0]/[0.06] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#EEE7DA]/70">
                      {goal.type}
                    </span>
                    {isHidden && (
                      <span className="rounded-full bg-[#FAF7F0]/[0.07] px-2.5 py-0.5 text-xs font-semibold text-[#EEE7DA]/70">
                        Hidden from guests
                      </span>
                    )}
                    {!isHidden && isFunded && (
                      <span className="rounded-full bg-[#A9BC96]/18 px-2.5 py-0.5 text-xs font-semibold text-[#A9BC96]">
                        Funded
                      </span>
                    )}
                    {!isHidden &&
                      goal.type === "item" &&
                      goal.displayStatus === "claimed" && (
                        <span className="rounded-full bg-[#D9B98A]/18 px-2.5 py-0.5 text-xs font-semibold text-[#D9B98A]">
                          Claimed
                        </span>
                      )}
                  </div>

                  {goal.description && (
                    <p className="text-sm text-[#EEE7DA]/70">{goal.description}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium tabular-nums text-[#EEE7DA]/70">
                    {goal.type === "contribution" && goal.targetAmount && (
                      <span>
                        Target:{" "}
                        <strong className="text-[#FAF7F0]">
                          {formatINR(goal.targetAmount)}
                        </strong>
                      </span>
                    )}
                    <span>
                      Received:{" "}
                      <strong className="text-[#A9BC96]">
                        {formatINR(goal.receivedAmount)}
                      </strong>
                    </span>
                    <span>
                      Pledged:{" "}
                      <strong className="text-[#D9B98A]">
                        {formatINR(goal.pledgedAmount)}
                      </strong>
                    </span>
                    <span>
                      Claims:{" "}
                      <strong className="text-[#FAF7F0]">
                        {goal.activeClaimCount}
                      </strong>
                    </span>
                  </div>

                  {/* Goal actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEdit(goal)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] px-3 text-xs font-semibold text-[#FAF7F0] hover:bg-[#FAF7F0]/[0.12]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    {goal.status === "funded" ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => patchGoal(goal.id, { status: "open" })}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] px-3 text-xs font-semibold text-[#FAF7F0] hover:bg-[#FAF7F0]/[0.12]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reopen goal
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => patchGoal(goal.id, { status: "funded" })}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#5E6B4F]/35 bg-[#A9BC96]/18/70 px-3 text-xs font-semibold text-[#A9BC96] hover:bg-[#A9BC96]/15"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark fully funded
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        patchGoal(goal.id, {
                          status: isHidden ? "open" : "hidden",
                        })
                      }
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] px-3 text-xs font-semibold text-[#EEE7DA]/70 hover:bg-[#FAF7F0]/[0.12]"
                    >
                      {isHidden ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Show on page
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Hide
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteGoal(goal)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-transparent px-2.5 text-xs font-semibold text-[#EEE7DA]/55 hover:bg-[#85866B]/10 hover:text-[#B7A991]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Goal Modal */}
      {formState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#FAF7F0]/12 bg-[#1B1815] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
                {formState.id ? "Edit goal" : "Add a new goal"}
              </h3>
              <button
                type="button"
                onClick={() => setFormState(null)}
                className="rounded-full p-1.5 text-[#EEE7DA]/55 hover:bg-[#FAF7F0]/[0.1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <p className="mt-3 rounded-xl bg-[#85866B]/10 px-3 py-2 text-xs font-medium text-[#CFD0B8]">
                {error}
              </p>
            )}

            <form onSubmit={handleSaveGoal} className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {(["contribution", "item", "open"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      setFormState({
                        ...formState,
                        type: t,
                        targetAmount:
                          t === "contribution"
                            ? formState.targetAmount || "50000"
                            : "",
                      })
                    }
                    className={`min-h-[42px] rounded-xl border text-xs font-semibold capitalize transition ${
                      formState.type === t
                        ? "border-[#85866B] bg-[#85866B] text-white"
                        : "border-[#FAF7F0]/15 bg-[#FAF7F0]/[0.05] text-[#FAF7F0]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#FAF7F0]">
                  Title
                </label>
                <input
                  type="text"
                  value={formState.title}
                  onChange={(e) =>
                    setFormState({ ...formState, title: e.target.value })
                  }
                  maxLength={100}
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#FAF7F0]/15 px-3.5 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#FAF7F0]">
                  Short description
                </label>
                <textarea
                  rows={2}
                  value={formState.description}
                  onChange={(e) =>
                    setFormState({ ...formState, description: e.target.value })
                  }
                  maxLength={260}
                  className="w-full rounded-xl border border-[#FAF7F0]/15 px-3.5 py-2.5 text-sm"
                />
              </div>

              {formState.type === "contribution" && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#FAF7F0]">
                    Target amount (₹)
                  </label>
                  <input
                    type="number"
                    min={500}
                    max={10000000}
                    value={formState.targetAmount}
                    onChange={(e) =>
                      setFormState({ ...formState, targetAmount: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[#FAF7F0]/15 px-3.5 text-sm font-semibold tabular-nums"
                  />
                  <label className="flex items-center gap-2 text-xs text-[#EEE7DA]/70">
                    <input
                      type="checkbox"
                      checked={formState.allowOverfund}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          allowOverfund: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#85866B]"
                    />
                    Keep accepting contributions even after target is reached
                  </label>
                </div>
              )}

              <ImagePicker
                label="Goal photo (optional)"
                theme="dark"
                value={formState.image}
                onChange={(img) => setFormState({ ...formState, image: img })}
                presets={IMAGE_PRESETS}
                aspectClass="aspect-[16/9] max-h-40"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormState(null)}
                  className="min-h-[44px] rounded-xl border border-[#FAF7F0]/15 px-4 text-sm font-medium text-[#EEE7DA]/70"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] rounded-xl bg-[#85866B] px-5 text-sm font-semibold text-white hover:bg-[#696B55] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save goal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Goal Confirmation Modal (PRD Rule 10) */}
      {confirmDeleteGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#FAF7F0]/12 bg-[#1B1815] p-6 shadow-2xl">
            <h3 className="font-editorial text-2xl font-semibold text-[#FAF7F0]">
              Remove “{confirmDeleteGoal.title}”?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#EEE7DA]/70">
              {confirmDeleteGoal.totalClaimsCount > 0
                ? `This goal already has ${confirmDeleteGoal.totalClaimsCount} guest claim(s). Removing it will take it off your guest page, while safely keeping all existing claims in your dashboard history.`
                : "This will permanently remove the goal from your wedding page."}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteGoal(null)}
                className="min-h-[42px] rounded-xl border border-[#FAF7F0]/15 px-4 text-sm font-medium text-[#EEE7DA]/70"
              >
                Keep goal
              </button>
              <button
                type="button"
                disabled={busyId === confirmDeleteGoal.id}
                onClick={() => deleteGoal(confirmDeleteGoal.id)}
                className="min-h-[42px] rounded-xl bg-[#85866B] px-4 text-sm font-semibold text-white hover:bg-[#696B55]"
              >
                Remove goal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
