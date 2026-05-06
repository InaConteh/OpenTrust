import { v } from "convex/values";
import { mutation } from "./_generated/server";

/** Deep hook: NIN + MOSIP only when user moves toward BNPL (Layer 2). */
export const submitNinForBnpl = mutation({
  args: { userId: v.id("users"), nin: v.string() },
  handler: async (ctx, { userId, nin }) => {
    const u = await ctx.db.get(userId);
    if (!u) {
      throw new Error("user_not_found");
    }
    const clean = nin.replace(/\D/g, "");
    if (clean.length < 8) {
      throw new Error("invalid_nin");
    }
    const existing = await ctx.db
      .query("users")
      .withIndex("by_nin", (q) => q.eq("nin", clean))
      .first();
    if (existing && existing._id !== userId) {
      throw new Error("nin_already_linked");
    }
    /** Sandbox placeholder: real MOSIP verification runs server-side in production. */
    await ctx.db.patch(userId, {
      nin: clean,
      mosipVerified: true,
    });
    return { ok: true as const };
  },
});
