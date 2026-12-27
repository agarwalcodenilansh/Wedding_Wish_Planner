"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calendar,
  ExternalLink,
  Gift,
  Landmark,
  LogOut,
  PauseCircle,
  PlayCircle,
  Mail,
  Settings,
  Share2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { formatINR, formatWeddingDate } from "@/lib/format";
import { ClaimsTab } from "./ClaimsTab";
import { GuestsTab } from "./GuestsTab";
import { GoalsTab } from "./GoalsTab";
import { ReceivedGiftsTab } from "./ReceivedGiftsTab";
import { SettingsTab } from "./SettingsTab";
import { WeddingPlannerTab } from "./WeddingPlannerTab";
import { InvitationCardTab } from "./InvitationCardTab";
import { ShareToolkit } from "./ShareModal";
import type { DashboardPayload } from "./types";

type TabId =
  | "claims"
  | "card"
  | "guests"
  | "goals"
  | "planner"
  | "received"
  | "settings";

export function CoupleDashboardClient({
  initialData,
  showWelcome = false,
}: {
  initialData: DashboardPayload;
  showWelcome?: boolean;
}) {
  const router = useRouter();
  const [data, setData] = useState<DashboardPayload>(initialData);
  const [activeTab, setActiveTab] = useState<TabId>("claims");
  const [showShareModal, setShowShareModal] = useState(showWelcome);
  const [showJointTip, setShowJointTip] = useState(true);
  const [togglingPause, setTogglingPause] = useState(false);

  const { wedding, summary, goals, claims, receivedGifts } = data;
  const coupleName = `${wedding.partner1Name} & ${wedding.partner2Name}`;

  async function refreshDashboard() {
    const res = await fetch(`/api/weddings/${wedding.id}`, { cache: "no-store" });
    if (res.ok) {
      const fresh = (await res.json()) as DashboardPayload;
      setData(fresh);
    }
  }

  async function handleTogglePause() {
    setTogglingPause(true);
    try {
      const res = await fetch(`/api/weddings/${wedding.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPaused: !wedding.isPaused }),
      });
      if (res.ok) {
        await refreshDashboard();
      }
    } finally {
      setTogglingPause(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="invite-stage invite-scope dashboard-dark min-h-screen overflow-x-hidden pb-16">
      {/* Soft photographic stage behind the ledger */}
      <div className="photo-stage" aria-hidden>
        <div className="photo-stage-image" />
        <div className="photo-stage-scrim" />
      </div>
      <div className="pointer-events-none fixed inset-0 z-0 bg-[#17140F]/55" aria-hidden />
      <div className="invite-stage-backdrop" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-3" title="AreOne home">
            <span className="font-script text-2xl leading-none text-[#FAF7F0] sm:text-3xl">
              AreOne
            </span>
            <span className="border-l border-[#FAF7F0]/25 pl-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#EEE7DA]/80">
              Couple Dashboard
            </span>
          </Link>

          <nav className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              className="btn-olive inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[10px] font-semibold uppercase tracking-[0.14em]"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share &amp; QR
            </button>

            <Link
              href={`/w/${wedding.slug}?preview=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ivory-ghost min-h-[40px] px-4 text-[10px] font-semibold uppercase tracking-[0.14em]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Preview as guest</span>
              <span className="sm:hidden">Preview</span>
            </Link>
          </nav>
        </header>

        <div className="mt-9 flex flex-wrap items-end justify-between gap-5 border-b border-[#FAF7F0]/15 pb-7">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#B7A991]">
              Your wedding ledger
            </p>
            <h1 className="mt-3 text-3xl leading-tight text-[#FAF7F0] sm:text-5xl">
              {coupleName}
            </h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#EEE7DA]/70">
              <span>{formatWeddingDate(wedding.weddingDate, "en")}</span>
              <span className="h-1 w-1 rounded-full bg-[#B7A991]" />
              <span>Shagun with meaning</span>
              {wedding.isPaused && (
                <span className="rounded-full border border-[#D9B98A]/40 bg-[#D9B98A]/10 px-2.5 py-0.5 text-[#D9B98A]">
                  Paused
                </span>
              )}
            </p>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={togglingPause}
              onClick={handleTogglePause}
              title={wedding.isPaused ? "Resume gifting" : "Pause gifting"}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#FAF7F0]/20 px-3.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EEE7DA]/70 transition hover:border-[#FAF7F0]/45 hover:text-[#FAF7F0] disabled:opacity-50"
            >
              {wedding.isPaused ? (
                <>
                  <PlayCircle className="h-4 w-4 text-[#A9BC96]" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <PauseCircle className="h-4 w-4 text-[#D9B98A]" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EEE7DA]/60 transition hover:text-[#FAF7F0]"
            >
              <LogOut className="h-4 w-4" />
              <span>Log out</span>
            </button>
          </div>
        </div>

        {/* Ledger summary strip */}
        <section className="grid grid-cols-1 gap-y-6 border-b border-[#FAF7F0]/15 py-7 sm:grid-cols-3 sm:gap-y-0 sm:divide-x sm:divide-[#FAF7F0]/12">
          <div className="sm:pr-8">
            <p className="invite-eyebrow text-[#B7A991]">Total received</p>
            <p className="font-editorial mt-2.5 text-4xl font-light tabular-nums text-[#A9BC96] sm:text-5xl">
              {formatINR(summary.totalReceived)}
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-[#EEE7DA]/60">
              Confirmed in your bank or received in person
            </p>
          </div>

          <div className="sm:px-8">
            <p className="invite-eyebrow text-[#B7A991]">Total pledged</p>
            <p className="font-editorial mt-2.5 text-4xl font-light tabular-nums text-[#D9B98A] sm:text-5xl">
              {formatINR(summary.totalPledged)}
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-[#EEE7DA]/60">
              Awaiting your “Mark as received” confirmation
            </p>
          </div>

          <div className="sm:pl-8">
            <p className="invite-eyebrow text-[#B7A991]">Active gift claims</p>
            <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
              <p className="font-editorial text-4xl font-light tabular-nums text-[#FAF7F0] sm:text-5xl">
                {summary.activeClaimsCount}
              </p>
              {summary.needsReviewCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D9B98A]/35 bg-[#D9B98A]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#D9B98A]">
                  <AlertTriangle className="h-3 w-3" />
                  {summary.needsReviewCount} to review
                </span>
              )}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[#EEE7DA]/60">
              Across {goals.length} active goals · {receivedGifts.length} already received
            </p>
          </div>
        </section>

        {/* Optional Informational Tip Card (PRD C12 — informational only, no bank referral) */}
        {showJointTip && (
          <section className="mt-6 flex items-start justify-between gap-4 rounded-[22px] border border-[#FAF7F0]/10 bg-[#FAF7F0]/[0.04] px-5 py-4">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#FAF7F0]/15 bg-[#1E1B18] text-[#B7A991]">
                <Landmark className="h-4 w-4" />
              </span>
              <div>
                <p className="font-editorial text-base text-[#FAF7F0]">
                  Thinking of a joint account for your goals?
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#EEE7DA]/65">
                  Many couples open a simple joint savings account (or dedicate one
                  existing account) just for wedding shagun so honeymoon and home
                  savings stay neatly separated from daily spending. Just a warm tip
                  — we have no bank tie-ups or referrals.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowJointTip(false)}
              aria-label="Dismiss tip"
              className="rounded-full p-1 text-[#EEE7DA]/55 transition hover:text-[#FAF7F0]"
            >
              <X className="h-4 w-4" />
            </button>
          </section>
        )}

        {/* Ledger tabs */}
        <nav
          className="mt-7 flex gap-1 overflow-x-auto border-b border-[#FAF7F0]/15"
          aria-label="Dashboard sections"
        >
          {(
            [
              {
                id: "claims",
                label: "Claims",
                count: claims.length,
                icon: Users,
              },
              {
                id: "card",
                label: "Invitation Card",
                count: null,
                icon: Mail,
              },
              {
                id: "guests",
                label: "Guests & RSVP",
                count: null,
                icon: Users,
              },
              {
                id: "goals",
                label: "Goals",
                count: goals.length,
                icon: Sparkles,
              },
              {
                id: "planner",
                label: "Wedding Planner",
                count: "Addon",
                icon: Calendar,
              },
              {
                id: "received",
                label: "Received gifts",
                count: receivedGifts.length,
                icon: Gift,
              },
              {
                id: "settings",
                label: "Settings & Share",
                count: null,
                icon: Settings,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex min-h-[48px] shrink-0 items-center gap-2 px-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                  active
                    ? "text-[#FAF7F0]"
                    : "text-[#EEE7DA]/50 hover:text-[#EEE7DA]/85"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${active ? "text-[#B7A991]" : "text-[#EEE7DA]/35"}`}
                />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span className="font-editorial text-xs italic tabular-nums text-[#B7A991]">
                    {tab.count}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-2.5 -bottom-px h-[2px] bg-[#B7A991]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-6">
          {/* Active Tab View */}
          {activeTab === "claims" && (
            <ClaimsTab
              weddingId={wedding.id}
              claims={claims}
              goals={goals}
              onRefresh={refreshDashboard}
            />
          )}

          {activeTab === "card" && (
            <InvitationCardTab wedding={wedding} onRefresh={refreshDashboard} />
          )}

          {activeTab === "guests" && <GuestsTab weddingId={wedding.id} />}

          {activeTab === "goals" && (
            <GoalsTab
              weddingId={wedding.id}
              goals={goals}
              onRefresh={refreshDashboard}
            />
          )}

          {activeTab === "planner" && (
            <WeddingPlannerTab
              wedding={wedding}
              events={data.events}
              checklist={data.checklist}
              songs={data.songs}
              onRefresh={refreshDashboard}
            />
          )}

          {activeTab === "received" && (
            <ReceivedGiftsTab
              weddingId={wedding.id}
              showNames={wedding.showNames}
              gifts={receivedGifts}
              onRefresh={refreshDashboard}
            />
          )}

          {activeTab === "settings" && (
            <SettingsTab wedding={wedding} onRefresh={refreshDashboard} />
          )}
        </div>

        {/* Sheet signature */}
        <div className="mt-12 border-t border-[#FAF7F0]/10 pt-6 text-center">
          <span className="font-script text-2xl text-[#FAF7F0]">AreOne</span>
          <span className="ml-2 text-sm text-[#B7A991]">««»»</span>
        </div>
      </div>

      {/* Share & QR Modal */}
      {showShareModal && (
        <ShareToolkit
          wedding={wedding}
          asModal
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
}
