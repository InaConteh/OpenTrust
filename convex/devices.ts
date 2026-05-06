import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listForUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("device_plans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

/** Device PAYG: daily micro-payments; lock state hooks to remote MDM in production. */
export const upsertPlan = mutation({
  args: {
    userId: v.id("users"),
    deviceId: v.string(),
    dailyAmountSle: v.number(),
    totalDevicePriceSle: v.number(),
  },
  handler: async (ctx, args) => {
    const plans = await ctx.db
      .query("device_plans")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    const existing = plans.find((p) => p.deviceId === args.deviceId);
    if (existing) {
      return existing._id;
    }
    return await ctx.db.insert("device_plans", {
      userId: args.userId,
      deviceId: args.deviceId,
      dailyAmountSle: args.dailyAmountSle,
      balanceSle: args.totalDevicePriceSle,
      locked: true,
    });
  },
});

export const recordMicroPayment = mutation({
  args: { planId: v.id("device_plans") },
  handler: async (ctx, { planId }) => {
    const plan = await ctx.db.get(planId);
    if (!plan) {
      throw new Error("plan_not_found");
    }
    const paid = Math.min(plan.balanceSle, plan.dailyAmountSle);
    const balanceSle = Math.max(0, plan.balanceSle - paid);
    const locked = balanceSle > 0;
    await ctx.db.patch(planId, {
      balanceSle,
      locked,
      lastPaymentAt: Date.now(),
    });
    return { balanceSle, locked };
  },
});

/** Stub for OEM remote lock API — wire to your MDM in production. */
export const setRemoteLock = mutation({
  args: { planId: v.id("device_plans"), locked: v.boolean() },
  handler: async (ctx, { planId, locked }) => {
    await ctx.db.patch(planId, { locked });
    return { ok: true as const };
  },
});
