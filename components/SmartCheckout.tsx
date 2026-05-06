"use client";

import type { ReactNode } from "react";
import { digitalPriceAfterSubsidy } from "@/lib/finance/defi-discount";
import { DEFI_DISCOUNT_PCT } from "@/lib/constants";

type Props = {
  cashPriceSle: number;
  productName: string;
  children?: ReactNode;
};

export function SmartCheckout({ cashPriceSle, productName, children }: Props) {
  const digital = digitalPriceAfterSubsidy(cashPriceSle);
  return (
    <section className="card space-y-4 p-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-black/50">
          Smart checkout · Layer 3
        </p>
        <h2 className="font-display text-xl font-bold text-brand-navy">{productName}</h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-black/[0.03] p-4">
          <p className="text-xs text-black/55">Cash market</p>
          <p className="font-display text-2xl font-bold text-black/45 line-through decoration-black/30">
            SLE {cashPriceSle.toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl bg-brand-emerald/10 p-4 ring-1 ring-brand-emerald/25">
          <p className="text-xs text-brand-navy/70">OpenTrust digital</p>
          <p className="font-display text-2xl font-bold text-brand-emerald">
            SLE {digital.toFixed(2)}
          </p>
          <p className="mt-1 text-[11px] font-medium text-brand-navy/70">
            DeFi yield subsidy · −{DEFI_DISCOUNT_PCT}%
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}
