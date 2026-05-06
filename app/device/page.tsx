"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { DEVICE_DAILY_SLE } from "@/lib/constants";
import { getStoredUserId } from "@/lib/user-storage";
import { KrioAssistant } from "@/components/KrioAssistant";
import { AppFooter } from "@/components/AppFooter";
import type { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";

export default function DevicePage() {
  const userId = getStoredUserId() as Id<"users"> | null;
  const plans = useQuery(
    api.devices.listForUser,
    userId ? { userId } : "skip"
  );
  const upsert = useMutation(api.devices.upsertPlan);
  const pay = useMutation(api.devices.recordMicroPayment);
  const lock = useMutation(api.devices.setRemoteLock);
  const [busy, setBusy] = useState(false);

  if (!userId) {
    return (
      <div className="p-6">
        <Link href="/login" className="underline">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-28 pt-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-brand-navy">
          Device PAYG
        </h1>
        <p className="text-sm text-black/65">
          Layer 4 · Daily micro-payments — remote lock hooks stubbed for OEM APIs.
        </p>
      </header>

      <button
        type="button"
        className="btn-cta mt-6 w-full rounded-2xl py-3 text-sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await upsert({
              userId,
              deviceId: `DEV-${Date.now()}`,
              dailyAmountSle: DEVICE_DAILY_SLE,
              totalDevicePriceSle: 450,
            });
          } finally {
            setBusy(false);
          }
        }}
      >
        Register demo handset plan (SLE {DEVICE_DAILY_SLE}/day)
      </button>

      <div className="mt-6 space-y-3">
        {(plans ?? []).map((p) => (
          <div key={p._id} className="card space-y-2 p-4">
            <p className="text-xs text-black/50">{p.deviceId}</p>
            <p className="font-display text-xl font-bold">
              Balance SLE {p.balanceSle.toFixed(2)}
            </p>
            <p className="text-sm">
              Locked: {p.locked ? "yes (remote API stub)" : "no"}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className="flex-1 rounded-xl bg-brand-emerald py-2 text-sm font-semibold text-white"
                onClick={() => void pay({ planId: p._id })}
              >
                Pay day
              </button>
              <button
                type="button"
                className="flex-1 rounded-xl border py-2 text-sm"
                onClick={() => void lock({ planId: p._id, locked: !p.locked })}
              >
                Toggle lock
              </button>
            </div>
          </div>
        ))}
      </div>

      <AppFooter />
      <KrioAssistant />
    </div>
  );
}
