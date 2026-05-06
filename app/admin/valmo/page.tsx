"use client";

import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/convex/_generated/api";

export default function ValmoBoardPage() {
  const jobs = useQuery(api.logistics.listOpenJobs, {});
  const bid = useMutation(api.logistics.placeBid);
  const [amount, setAmount] = useState("15");
  const [courier, setCourier] = useState("Courier-001");

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6">
      <Link href="/admin" className="text-sm font-semibold text-brand-emerald underline">
        ← Overview
      </Link>
      <h1 className="mt-4 font-display text-2xl font-bold text-brand-navy">
        Valmo logistics bidding
      </h1>
      <p className="text-sm text-black/65">
        Independent couriers bid for next-day delivery jobs [PRD].
      </p>

      <div className="mt-6 space-y-4">
        {(jobs ?? []).map((j) => (
          <article key={j._id} className="card space-y-2 p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-semibold text-brand-navy">{j.payloadSummary}</p>
              <span className="rounded-full bg-black/[0.05] px-2 py-1 text-xs uppercase">
                {j.status}
              </span>
            </div>
            <p className="text-xs text-black/55">
              {j.originLabel} → {j.destLabel}
            </p>
            <p className="text-xs text-black/45">
              Bids: {j.bids.length} · Timer (stub):{" "}
              {Math.max(0, 600 - Math.floor((Date.now() - j.createdAt) / 1000))}s
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <input
                className="flex-1 min-w-[8rem] rounded-xl border px-3 py-2 text-sm"
                value={courier}
                onChange={(e) => setCourier(e.target.value)}
                placeholder="Courier id"
              />
              <input
                className="w-28 rounded-xl border px-3 py-2 text-sm"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                inputMode="decimal"
              />
              <button
                type="button"
                className="btn-cta rounded-xl px-4 py-2 text-sm font-semibold"
                onClick={() =>
                  void bid({
                    jobId: j._id,
                    courierId: courier,
                    amountSle: Number(amount) || 0,
                  })
                }
              >
                Bid now
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
