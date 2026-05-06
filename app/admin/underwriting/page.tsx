"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { api } from "@/convex/_generated/api";

export default function UnderwritingPage() {
  const merchants = useQuery(api.admin.listMerchantsForUnderwriting, {});

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-6">
      <Link href="/admin" className="text-sm font-semibold text-brand-emerald underline">
        ← Overview
      </Link>
      <h1 className="mt-4 font-display text-2xl font-bold text-brand-navy">
        AI underwriting (BharatMLStack footprint)
      </h1>
      <p className="text-sm text-black/65">
        Local LLM processes transcripts privately; scores sync via Convex credit engine.
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-black/10 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-black/[0.03] text-xs uppercase tracking-wide text-black/55">
            <tr>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">NIN</th>
              <th className="px-4 py-3">MOSIP</th>
              <th className="px-4 py-3">Alt score</th>
              <th className="px-4 py-3">Orders (30d)</th>
            </tr>
          </thead>
          <tbody>
            {(merchants ?? []).map((u) => (
              <tr key={u._id} className="border-t border-black/5">
                <td className="px-4 py-3 font-medium">{u.phone}</td>
                <td className="px-4 py-3">{u.nin ?? "—"}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      u.mosipVerified
                        ? "bg-brand-emerald/15 text-brand-emerald"
                        : "bg-black/5 text-black/55"
                    }`}
                  >
                    {u.mosipVerified ? "Verified" : "Pending"}
                  </span>
                </td>
                <td className="px-4 py-3">{u.alternateScore ?? "—"}</td>
                <td className="px-4 py-3">
                  {u.trustFootprint?.orderCount30d ?? 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
