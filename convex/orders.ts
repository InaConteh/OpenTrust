import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const FLOAT_MS = 10 * 24 * 60 * 60 * 1000;
const DEFI_DISCOUNT = 0.05;

function commissionPct(min: number, max: number, salt: string) {
  let h = 0;
  for (let i = 0; i < salt.length; i++) {
    h = (h * 31 + salt.charCodeAt(i)) >>> 0;
  }
  const t = (h % 10000) / 10000;
  return Math.round((min + t * (max - min)) * 10) / 10;
}

export const placeOrder = mutation({
  args: {
    userId: v.id("users"),
    productId: v.id("products"),
    qty: v.number(),
    paymentProvider: v.union(v.literal("orange"), v.literal("afrimoney")),
  },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);
    if (!product) {
      throw new Error("product_not_found");
    }
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("user_not_found");
    }
    const qty = Math.max(1, Math.floor(args.qty));
    const cashPriceSle = Math.round(product.retailCashPriceSle * qty * 100) / 100;
    const digitalPriceSle =
      Math.round(cashPriceSle * (1 - DEFI_DISCOUNT) * 100) / 100;
    const now = Date.now();
    const floatReleaseAt = now + FLOAT_MS;
    const pct = commissionPct(
      product.commissionMinPct,
      product.commissionMaxPct,
      `${args.userId}-${now}`
    );
    const mobileMoneyRef = `NPS-${args.paymentProvider.toUpperCase()}-${now}`;

    const orderId = await ctx.db.insert("orders", {
      userId: args.userId,
      productId: args.productId,
      qty,
      cashPriceSle,
      digitalPriceSle,
      mobileMoneyRef,
      status: "float_hold",
      floatReleaseAt,
      commissionPct: pct,
      createdAt: now,
    });

    await ctx.db.insert("float_ledger", {
      orderId,
      amountSle: digitalPriceSle,
      releaseAt: floatReleaseAt,
      released: false,
    });

    await ctx.db.insert("transaction_events", {
      userId: args.userId,
      kind: "order_placed",
      amountSle: digitalPriceSle,
      productId: args.productId,
      createdAt: now,
    });

    await ctx.db.insert("logistics_jobs", {
      orderId,
      originLabel: "Supplier hub (Freetown)",
      destLabel: "Merchant delivery zone",
      payloadSummary: `${qty}× ${product.name}`,
      status: "open",
      bids: [],
      createdAt: now,
    });

    return { orderId, digitalPriceSle, floatReleaseAt, commissionPct: pct };
  },
});

export const listForUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});
