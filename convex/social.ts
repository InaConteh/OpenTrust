import { v } from "convex/values";
import { mutation } from "./_generated/server";

/** WhatsApp Status share trail → alternative-data footprint. */
export const recordShare = mutation({
  args: { userId: v.id("users"), productId: v.optional(v.id("products")) },
  handler: async (ctx, { userId, productId }) => {
    await ctx.db.insert("transaction_events", {
      userId,
      kind: "share",
      productId,
      createdAt: Date.now(),
    });
    return { ok: true as const };
  },
});
