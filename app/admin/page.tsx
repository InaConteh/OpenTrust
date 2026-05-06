"use client";

import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { api } from "@/convex/_generated/api";
import { FLOAT_DAYS } from "@/lib/constants";
import { KrioAssistant } from "@/components/KrioAssistant";

export default function AdminOverviewPage() {
  const overview = useQuery(api.admin.ecosystemOverview, {});
  const float = useQuery(api.float.ledgerSnapshot, {});
  const release = useMutation(api.float.processDueReleases);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-navy">
            Operator workspace
          </h1>
          <p className="text-sm text-black/65">
            Float cycle ({FLOAT_DAYS} days) · Strategic overview (dark-mode friendly).
          </p>
        </div>
        <div className="flex gap-2 text-sm font-semibold">
          <Link href="/admin/valmo" className="rounded-xl bg-brand-navy px-4 py-2 text-white">
            Valmo board
          </Link>
          <Link
            href="/admin/underwriting"
            className="rounded-xl border border-brand-navy px-4 py-2 text-brand-navy"
          >
            Underwriting
          </Link>
        </div>
      </header>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-[#0b1220] p-5 text-white shadow-lg">
          <p className="text-xs text-white/60">Active merchants</p>
          <p className="mt-2 font-display text-3xl font-bold text-brand-emerald">
            {overview?.activeMerchants ?? "—"}
          </p>
        </div>
        <div className="rounded-2xl bg-[#0b1220] p-5 text-white shadow-lg">
          <p className="text-xs text-white/60">Orders</p>
          <p className="mt-2 font-display text-3xl font-bold text-brand-gold">
            {overview?.totalOrders ?? "—"}
          </p>
        </div>
        <div className="rounded-2xl bg-[#0b1220] p-5 text-white shadow-lg">
          <p className="text-xs text-white/60">Open float bookings</p>
          <p className="mt-2 font-display text-3xl font-bold text-white">
            {overview?.openFloatBookings ?? "—"}
          </p>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-brand-navy">
            Float ledger (next releases)
          </h2>
          <button
            type="button"
            className="rounded-xl bg-brand-emerald px-4 py-2 text-sm font-semibold text-white"
            onClick={() => void release({})}
          >
            Run release job
          </button>
        </div>
        <p className="mt-2 text-sm text-black/60">
          Open rows: {float?.totalOpen ?? "—"}
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          {(float?.upcoming ?? []).map((row) => (
            <li
              key={row._id}
              className="flex justify-between rounded-xl bg-black/[0.03] px-3 py-2"
            >
              <span>SLE {row.amountSle}</span>
              <span className="text-black/55">
                {new Date(row.releaseAt).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <KrioAssistant />
    </div>
  );
}
