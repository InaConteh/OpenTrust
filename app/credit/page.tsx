"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "@/convex/_generated/api";
import { getStoredUserId } from "@/lib/user-storage";
import { KrioAssistant } from "@/components/KrioAssistant";
import { AppFooter } from "@/components/AppFooter";
import { BNPL_RANGE_SLE } from "@/lib/constants";
import type { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";

export default function CreditPage() {
  const userId = getStoredUserId() as Id<"users"> | null;
  const dashboard = useQuery(
    api.credit.getDashboard,
    userId ? { userId } : "skip"
  );
  const user = useQuery(api.auth.getUser, userId ? { userId } : "skip");
  const submitNin = useMutation(api.users.submitNinForBnpl);
  const syncFootprint = useMutation(api.credit.syncFootprint);
  const [nin, setNin] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (userId) {
      void syncFootprint({ userId });
    }
  }, [userId, syncFootprint]);

  if (!userId) {
    return (
      <div className="p-6">
        <Link href="/login" className="text-brand-emerald underline">
          Sign in
        </Link>{" "}
        to see your BNPL path.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-28 pt-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-brand-navy">
          Credit &amp; footprint
        </h1>
        <p className="text-sm text-black/65">
          Layer 2 — 30-day history unlocks sachetized limits ({BNPL_RANGE_SLE.min}–
          {BNPL_RANGE_SLE.max} SLE) after NIN / MOSIP.
        </p>
      </header>

      {dashboard === undefined ? (
        <p className="mt-6 text-sm">Loading…</p>
      ) : dashboard === null ? (
        <p className="mt-6 text-sm">No user.</p>
      ) : (
        <section className="mt-6 space-y-3">
          <div className="card p-4">
            <p className="text-xs font-semibold text-black/50">Alternate score</p>
            <p className="font-display text-3xl font-bold text-brand-navy">
              {dashboard.alternateScore}
            </p>
            <p className="text-sm text-black/60">
              Orders (30d): {dashboard.orderCount30d} · Target footprint for
              BharatMLStack.
            </p>
          </div>
          <div className="card p-4">
            <p className="text-xs font-semibold text-black/50">BNPL limit (SLE)</p>
            <p className="font-display text-3xl font-bold text-brand-emerald">
              {dashboard.limitSle}
            </p>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-black/10">
              <div
                className="h-full bg-brand-navy"
                style={{ width: `${dashboard.progressPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-black/55">
              NIN verified: {user?.mosipVerified ? "yes" : "no"}
            </p>
          </div>
        </section>
      )}

      <section className="mt-6 card space-y-3 p-4">
        <h2 className="font-display text-lg font-bold text-brand-navy">
          Deep hook — NIN for BNPL
        </h2>
        <p className="text-sm text-black/65">
          Only when moving from reselling to credit. MOSIP is mocked in this
          repository.
        </p>
        <input
          className="w-full rounded-xl border border-black/10 px-3 py-2 text-sm"
          inputMode="numeric"
          placeholder="National Identification Number"
          value={nin}
          onChange={(e) => setNin(e.target.value)}
        />
        <button
          type="button"
          disabled={busy}
          className="btn-cta w-full rounded-xl py-3 text-sm"
          onClick={async () => {
            setBusy(true);
            setMsg(null);
            try {
              await submitNin({ userId, nin });
              setMsg("NIN stored — MOSIP marked verified (sandbox).");
            } catch (e) {
              setMsg(e instanceof Error ? e.message : "error");
            } finally {
              setBusy(false);
            }
          }}
        >
          Submit NIN (BNPL unlock)
        </button>
        {msg ? <p className="text-sm text-brand-navy">{msg}</p> : null}
      </section>

      <AppFooter />
      <KrioAssistant />
    </div>
  );
}
