"use client";

import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { useEffect } from "react";
import { api } from "@/convex/_generated/api";
import { getStoredUserId } from "@/lib/user-storage";
import {
  downloadBlob,
  renderProductCardPng,
} from "@/lib/product-card-canvas";
import { digitalPriceAfterSubsidy } from "@/lib/finance/defi-discount";
import { KrioAssistant } from "@/components/KrioAssistant";
import { AppFooter } from "@/components/AppFooter";
import type { Id } from "@/convex/_generated/dataModel";

export default function MarketplacePage() {
  const userId = getStoredUserId() as Id<"users"> | null;
  const products = useQuery(api.products.list, {});
  const seed = useMutation(api.products.seedDemoCatalog);
  const recordShare = useMutation(api.social.recordShare);

  useEffect(() => {
    if (products && products.length === 0) {
      void seed({});
    }
  }, [products, seed]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col pb-28 pt-6">
      <header className="px-5">
        <p className="font-display text-xl font-bold text-brand-navy">
          Essentials marketplace
        </p>
        <p className="text-sm text-black/65">
          Layer 1 · Share professional cards to WhatsApp Status.
        </p>
      </header>

      {!userId ? (
        <p className="mx-5 mt-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Sign in via{" "}
          <Link href="/login" className="font-semibold underline">
            phone OTP
          </Link>{" "}
          to track commissions.
        </p>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-3 px-3">
        {(products ?? []).map((p) => {
          const digital = digitalPriceAfterSubsidy(p.retailCashPriceSle);
          return (
            <article key={p._id} className="card flex flex-col p-4">
              <div className="text-4xl" aria-hidden>
                {p.iconKey === "oil" ? "🛢️" : p.iconKey === "flour" ? "🌾" : "🍚"}
              </div>
              <h2 className="mt-2 font-display text-base font-bold leading-snug text-brand-navy">
                {p.name}
              </h2>
              <p className="mt-1 text-xs text-black/55">SKU {p.sku}</p>
              <p className="mt-3 text-sm font-semibold text-brand-emerald">
                SLE {digital.toFixed(0)}{" "}
                <span className="text-black/45 line-through">
                  {p.retailCashPriceSle}
                </span>
              </p>
              <div className="mt-auto flex flex-col gap-2 pt-4">
                <Link
                  href={`/checkout?productId=${p._id}`}
                  className="rounded-xl bg-brand-navy py-2 text-center text-sm font-semibold text-white"
                >
                  Checkout
                </Link>
                <button
                  type="button"
                  className="rounded-xl border border-brand-emerald py-2 text-sm font-semibold text-brand-emerald"
                  onClick={async () => {
                    if (userId) {
                      await recordShare({ userId, productId: p._id });
                    }
                    const blob = await renderProductCardPng({
                      title: p.name,
                      priceLabel: `SLE ${digital.toFixed(0)} · OpenTrust`,
                    });
                    downloadBlob(blob, `opentrust-${p.sku}.png`);
                  }}
                >
                  Share card
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <AppFooter />
      <KrioAssistant />
    </div>
  );
}
