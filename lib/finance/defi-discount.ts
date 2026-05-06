import { DEFI_DISCOUNT_PCT } from "@/lib/constants";

export function digitalPriceAfterSubsidy(cashPriceSle: number) {
  const factor = 1 - DEFI_DISCOUNT_PCT / 100;
  return Math.round(cashPriceSle * factor * 100) / 100;
}
