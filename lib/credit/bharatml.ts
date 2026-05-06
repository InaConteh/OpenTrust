/**
 * BharatMLStack integration surface — swap `scoreMerchant` body with your deployment.
 * Convex `credit.ts` hosts the production-grade scoring path; this module is for edge/UI hints.
 */

export type MerchantSignals = {
  orderCount30d: number;
  shareEvents30d: number;
};

export function scoreMerchantLocal(signals: MerchantSignals) {
  const raw = Math.min(
    100,
    signals.orderCount30d * 4 + signals.shareEvents30d * 2
  );
  return { score: Math.round(raw) };
}
