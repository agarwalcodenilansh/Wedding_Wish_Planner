"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Gift,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Smartphone,
  X,
  XCircle,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/format";
import { currencyInfo, formatMoney } from "@/lib/money";
import type { DashboardClaim, DashboardGoal } from "./types";

interface ClaimsTabProps {
  currency?: string;
  weddingId: string;
  claims: DashboardClaim[];
  goals: DashboardGoal[];
  onRefresh: () => Promise<void>;
}

export function ClaimsTab({
  currency = "INR",
  weddingId,
  claims,
  goals,
  onRefresh,
}: ClaimsTabProps) {
  const money = currencyInfo(currency);
  const fmt = (amount: number) => formatMoney(amount, currency);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [goalFilter, setGoalFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // Confirm-with-amount-adjustment inline editor
  const [confirmingClaim, setConfirmingClaim] = useState<DashboardClaim | null>(null);
  const [adjustedAmount, setAdjustedAmount] = useState<string>("");

  // Manual gift recording modal (PRD Edge Case: guest paid without claiming)
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualGoalId, setManualGoalId] = useState<string>(goals[0]?.id ?? "");
  const [manualName, setManualName] = useState("");
  const [manualAmount, setManualAmount] = useState("");
  const [manualMethod, setManualMethod] = useState<string>("cash");
  const [manualMessage, setManualMessage] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);
  const [savingManual, setSavingManual] = useState(false);

  const filteredClaims = useMemo(() => {
    const q = search.trim().toLowerCase();
    return claims.filter((c) => {
      if (statusFilter === "needs_review" && !c.needsReview) return false;
      if (statusFilter === "expired" && !c.expired) return false;
      if (
        ["claimed", "received", "cancelled"].includes(statusFilter) &&
        (c.effectiveStatus ?? c.status) !== statusFilter
      ) {
        return false;
      }
      if (goalFilter !== "all" && c.goalId !== goalFilter) return false;
      if (
        q &&
        !c.guestName.toLowerCase().includes(q) &&
        !(c.message ?? "").toLowerCase().includes(q) &&
        !c.goalTitleSnapshot.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [claims, statusFilter, goalFilter, search]);

  async function updateClaim(
    claimId: string,
    payload: { status?: string; amount?: number | null }
  ) {
    setBusyId(claimId);
    try {
      const res = await fetch(`/api/claims/${claimId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setConfirmingClaim(null);
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    setManualError(null);
    const targetGoalId = manualGoalId || goals[0]?.id;
    if (!targetGoalId) {
      setManualError("Please select a goal.");
      return;
    }
    if (!manualName.trim()) {
      setManualError("Please enter the guest’s name.");
      return;
    }

    setSavingManual(true);
    try {
      const res = await fetch(`/api/weddings/${weddingId}/claims`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId: targetGoalId,
          guestName: manualName.trim(),
          amount: manualAmount ? Number(manualAmount) : null,
          method: manualMethod,
          message: manualMessage.trim(),
          status: "received",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setManualError(data.error || "Could not record gift.");
        return;
      }
      setShowManualModal(false);
      setManualName("");
      setManualAmount("");
      setManualMessage("");
      await onRefresh();
    } finally {
      setSavingManual(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar: Filters + Search + Manual Add */}
      <div className="flex flex-col gap-3 rounded-3xl border border-[#1A1714]/12 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A5348]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by guest name, message, or goal..."
              className="min-h-[44px] w-full rounded-xl border border-[#1A1714]/15 bg-white pl-10 pr-4 text-sm text-[#1A1714] placeholder:text-[#5A5348] focus:border-[#1A1714] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={goalFilter}
              onChange={(e) => setGoalFilter(e.target.value)}
              aria-label="Filter by goal"
              className="min-h-[44px] rounded-xl border border-[#1A1714]/15 bg-white px-3 text-sm text-[#1A1714]"
            >
              <option value="all">All goals</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setManualGoalId(goals[0]?.id ?? "");
                setManualError(null);
                setShowManualModal(true);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1A1714] px-4 text-sm font-semibold text-white hover:bg-[#1A1714]"
            >
              <Plus className="h-4 w-4" />
              Record gift
            </button>
          </div>
        </div>

        {/* Status Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: "All" },
            { id: "claimed", label: "Pledged" },
            { id: "received", label: "Received" },
            { id: "needs_review", label: "Needs review (7d+)" },
            { id: "expired", label: "Expired holds" },
            { id: "cancelled", label: "Cancelled" },
          ].map((f) => {
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#FAF7F2] text-[#1A1714]"
                    : "bg-white text-[#5A5348] hover:bg-white"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Claims List */}
      {filteredClaims.length === 0 ? (
        <div className="rounded-3xl border border-[#1A1714]/12 bg-white px-6 py-12 text-center">
          <p className="font-editorial text-2xl font-semibold text-[#1A1714]">
            No claims match your filter yet
          </p>
          <p className="mt-1.5 text-sm text-[#5A5348]">
            Once guests tap “I’d love to gift this” on your wedding page, every gift and personal message will appear right here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredClaims.map((claim) => {
            const isBusy = busyId === claim.id;
            const isConfirming = confirmingClaim?.id === claim.id;

            return (
              <div
                key={claim.id}
                className={`rounded-3xl border bg-white p-5 transition ${
                  claim.needsReview
                    ? "border-[#D9B98A]/45 bg-[#D9B98A]/[0.05]"
                    : claim.status === "cancelled"
                      ? "border-[#1A1714]/12 opacity-70"
                      : "border-[#1A1714]/12"
                }`}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#1A1714]">
                        {claim.guestName}
                      </h3>

                      {claim.amount !== null && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-sm font-bold tabular-nums text-[#8A6D1F]">
                          {fmt(claim.amount)}
                        </span>
                      )}

                      {/* Status badge */}
                      {claim.status === "received" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#2F6B3A]/18 px-2.5 py-0.5 text-xs font-semibold text-[#2F6B3A]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Received
                        </span>
                      )}
                      {claim.status === "claimed" && !claim.expired && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D9B98A]/18 px-2.5 py-0.5 text-xs font-semibold text-[#8A6D1F]">
                          <Clock className="h-3.5 w-3.5" />
                          Pledged
                        </span>
                      )}
                      {claim.expired && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#5A5348]">
                          <Clock className="h-3.5 w-3.5" />
                          Expired hold — goal reopened
                        </span>
                      )}
                      {claim.status === "cancelled" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#5A5348]">
                          <XCircle className="h-3.5 w-3.5" />
                          Cancelled
                        </span>
                      )}
                      {claim.needsReview && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D9B98A]/18 px-2.5 py-0.5 text-xs font-semibold text-[#8A6D1F]">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Needs review
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A5348]">
                      <span className="font-medium text-[#1A1714]">
                        Goal: {claim.goalTitleSnapshot}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {claim.method === "cash" ? (
                          <>
                            <Gift className="h-3.5 w-3.5 text-[#8A6D1F]" />
                            Cash / at wedding
                          </>
                        ) : (
                          <>
                            <Smartphone className="h-3.5 w-3.5 text-[#2F6B3A]" />
                            {claim.method === "payment_link"
                              ? "Payment link"
                              : claim.method === "bank"
                                ? "Bank transfer"
                                : "UPI"}
                          </>
                        )}
                      </span>
                      <span>{formatRelativeTime(claim.createdAt)}</span>
                    </div>

                    {claim.message && (
                      <blockquote className="mt-2 rounded-2xl border border-[#1A1714]/10 bg-white px-3.5 py-2.5 text-sm italic leading-relaxed text-[#5A5348]">
                        “{claim.message}”
                      </blockquote>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {claim.status === "claimed" && !isConfirming && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setConfirmingClaim(claim);
                            setAdjustedAmount(
                              claim.amount !== null ? String(claim.amount) : ""
                            );
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2F6B3A] px-3.5 text-xs font-semibold text-white hover:bg-[#2F6B3A] disabled:opacity-50"
                        >
                          <Check className="h-4 w-4" />
                          Mark as received
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateClaim(claim.id, { status: "cancelled" })
                          }
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#1A1714]/15 bg-white px-3 text-xs font-semibold text-[#5A5348] hover:border-[#1A1714] hover:text-[#8A6D1F]"
                        >
                          Cancel
                        </button>
                      </>
                    )}

                    {claim.status === "received" && !isConfirming && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setConfirmingClaim(claim);
                            setAdjustedAmount(
                              claim.amount !== null ? String(claim.amount) : ""
                            );
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#1A1714]/12 bg-white px-3 text-xs font-medium text-[#5A5348] hover:bg-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit amount
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateClaim(claim.id, { status: "cancelled" })
                          }
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#1A1714]/12 bg-white px-3 text-xs font-medium text-[#5A5348] hover:text-[#8A6D1F]"
                        >
                          Cancel
                        </button>
                      </>
                    )}

                    {claim.status === "cancelled" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          updateClaim(claim.id, { status: "claimed" })
                        }
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#1A1714]/15 bg-white px-3 text-xs font-semibold text-[#5A5348] hover:bg-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Restore claim
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Confirm / Adjust Amount Panel (PRD Section 24 Edge Case) */}
                {isConfirming && (
                  <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#2F6B3A]/30 bg-[#2F6B3A]/18/60 p-4 sm:flex-row sm:items-end">
                    <div className="flex-1 space-y-1">
                      <label className="block text-xs font-semibold text-[#2F6B3A]">
                        Confirm received amount ({money.symbol}) — edit if they sent a different amount
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10000000}
                        value={adjustedAmount}
                        onChange={(e) => setAdjustedAmount(e.target.value)}
                        placeholder="Leave empty for physical item"
                        className="min-h-[42px] w-full rounded-xl border border-[#2F6B3A]/35 bg-white px-3 text-sm font-semibold tabular-nums text-[#1A1714] sm:w-56"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmingClaim(null)}
                        className="min-h-[42px] rounded-xl border border-[#1A1714]/15 bg-white px-3.5 text-xs font-semibold text-[#5A5348]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          updateClaim(claim.id, {
                            status: "received",
                            amount: adjustedAmount ? Number(adjustedAmount) : null,
                          })
                        }
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2F6B3A] px-4 text-xs font-semibold text-white hover:bg-[#2F6B3A]"
                      >
                        <Check className="h-4 w-4" />
                        Confirm received
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Record Manual Gift Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#1A1714]/12 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-semibold text-[#1A1714]">
                Record a gift manually
              </h3>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="rounded-full p-1.5 text-[#5A5348] hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#5A5348]">
              Use this if a guest paid you directly or handed you a gift without filling out the page.
            </p>

            {manualError && (
              <p className="mt-3 rounded-xl bg-[#1A1714]/10 px-3 py-2 text-xs font-medium text-[#5A5348]">
                {manualError}
              </p>
            )}

            <form onSubmit={handleManualSubmit} className="mt-4 space-y-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#1A1714]">
                  Goal
                </label>
                <select
                  value={manualGoalId}
                  onChange={(e) => setManualGoalId(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#1A1714]/15 bg-white px-3 text-sm"
                >
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#1A1714]">
                  Guest name
                </label>
                <input
                  type="text"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="e.g., Ramesh Uncle"
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#1A1714]/15 px-3.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#1A1714]">
                    Amount ({money.symbol})
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={manualAmount}
                    onChange={(e) => setManualAmount(e.target.value)}
                    placeholder={String(money.suggestedAmount)}
                    className="min-h-[44px] w-full rounded-xl border border-[#1A1714]/15 px-3.5 text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#1A1714]">
                    Method
                  </label>
                  <select
                    value={manualMethod}
                    onChange={(e) => setManualMethod(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#1A1714]/15 bg-white px-3 text-sm"
                  >
                    <option value="cash">Cash at wedding</option>
                    <option value="upi">UPI</option>
                    <option value="payment_link">Payment link</option>
                    <option value="bank">Bank transfer</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#1A1714]">
                  Note (optional)
                </label>
                <input
                  type="text"
                  value={manualMessage}
                  onChange={(e) => setManualMessage(e.target.value)}
                  placeholder="Sent directly to HDFC account"
                  className="min-h-[44px] w-full rounded-xl border border-[#1A1714]/15 px-3.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="min-h-[44px] rounded-xl border border-[#1A1714]/15 px-4 text-sm font-medium text-[#5A5348]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingManual}
                  className="min-h-[44px] rounded-xl bg-[#2F6B3A] px-5 text-sm font-semibold text-white hover:bg-[#2F6B3A] disabled:opacity-50"
                >
                  {savingManual ? "Saving..." : "Save as received"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
