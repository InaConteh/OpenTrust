"use client";

import { useMutation, useQuery } from "convex/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { getStoredUserId } from "@/lib/user-storage";
import { SmartCheckout } from "@/components/SmartCheckout";
import { KrioAssistant } from "@/components/KrioAssistant";
import { AppFooter } from "@/components/AppFooter";
import type { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";

export default function CheckoutPage() {
  const params = useSearchParams();
  const productId = params.get("productId") as Id<"products"> | null;
  const userId = getStoredUserId() as Id<"users"> | null;
  const product = useQuery(
    api.products.getById,
    productId ? { productId } : "skip"
  );
  const placeOrder = useMutation(api.orders.placeOrder);
  const syncFootprint = useMutation(api.credit.syncFootprint);
  const router = useRouter();
  const [provider, setProvider] = useState<"orange" | "afrimoney">("orange");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!productId) {
    return (
      <div className="p-6">
        <p className="text-sm">Missing product. Go back to the marketplace.</p>
        <Link href="/marketplace" className="text-brand-emerald underline">
          Marketplace
        </Link>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="p-6">
        <p className="text-sm">Sign in to pay with mobile money (mock NPS rail).</p>
        <Link href="/login" className="text-brand-emerald underline">
          Login
        </Link>
      </div>
    );
  }

  if (product === undefined) {
    return <p className="p-6 text-sm">Loading…</p>;
  }

  if (product === null) {
    return <p className="p-6 text-sm">Product not found.</p>;
  }

  return (
    <div className="mx-auto max-w-xl px-4 pb-28 pt-6">
      <SmartCheckout
        cashPriceSle={product.retailCashPriceSle}
        productName={product.name}
      >
        <div className="space-y-3">
          <p className="text-xs font-medium text-black/60">
            National Payment Switch (mock) — pick your mobile wallet
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setProvider("orange")}
              className={`flex-1 rounded-xl border-2 py-2 text-sm font-semibold ${
                provider === "orange"
                  ? "border-brand-emerald bg-brand-emerald/10"
                  : "border-black/10"
              }`}
            >
              Orange
            </button>
            <button
              type="button"
              onClick={() => setProvider("afrimoney")}
              className={`flex-1 rounded-xl border-2 py-2 text-sm font-semibold ${
                provider === "afrimoney"
                  ? "border-brand-emerald bg-brand-emerald/10"
                  : "border-black/10"
              }`}
            >
              AfriMoney
            </button>
          </div>
          <button
            type="button"
            disabled={loading}
            className="btn-cta w-full rounded-2xl py-4 text-base"
            onClick={async () => {
              setLoading(true);
              setStatus(null);
              try {
                const r = await placeOrder({
                  userId,
                  productId: product._id,
                  qty: 1,
                  paymentProvider: provider,
                });
                await syncFootprint({ userId });
                setStatus(
                  `Order held in 10-day float. Release at ${new Date(
                    r.floatReleaseAt
                  ).toLocaleString()}. Comm ~${r.commissionPct}%.`
                );
                setTimeout(() => router.push("/marketplace"), 1200);
              } catch (e) {
                setStatus(e instanceof Error ? e.message : "failed");
              } finally {
                setLoading(false);
              }
            }}
          >
            Pay via {provider === "orange" ? "Orange" : "AfriMoney"} (mock)
          </button>
          {status ? (
            <p className="text-sm text-brand-navy" role="status">
              {status}
            </p>
          ) : null}
        </div>
      </SmartCheckout>
      <AppFooter />
      <KrioAssistant />
    </div>
  );
}
