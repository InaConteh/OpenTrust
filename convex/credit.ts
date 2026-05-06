import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
const BNPL_MIN = 250;
const BNPL_MAX = 750;

/** BharatMLStack-style heuristic (server-side core placeholder). */
function alternateScoreFromSignals(orderCount30d: number, shareEvents: number) {
  const raw = Math.min(100, orderCount30d * 4 + shareEvents * 2);
  return Math.round(raw);
}

function bnplLimitSle(score: number, mosipVerified: boolean) {
  if (!mosipVerified || score < 15) {
    return 0;
  }
  const t = Math.min(100, score) / 100;
  return Math.round(BNPL_MIN + t * (BNPL_MAX - BNPL_MIN));
}

export const getDashboard = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get(userId);
    if (!user) {
      return null;
    }
    const cutoff = Date.now() - WINDOW_MS;
    const events = await ctx.db
      .query("transaction_events")
      .withIndex("by_user_time", (q) =>
        q.eq("userId", userId).gte("createdAt", cutoff)
      )
      .collect();

    const orderCount30d = events.filter((e) => e.kind === "order_placed").length;
    const shareEvents = events.filter((e) => e.kind === "share").length;

    const alternateScore = alternateScoreFromSignals(orderCount30d, shareEvents);
    const limitSle = bnplLimitSle(alternateScore, user.mosipVerified);

    return {
      alternateScore,
      limitSle,
      bnplMin: BNPL_MIN,
      bnplMax: BNPL_MAX,
      mosipVerified: user.mosipVerified,
      orderCount30d,
      progressPct: Math.min(100, alternateScore),
    };
  },
});

export const syncFootprint = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get(userId);
    if (!user) {
      return null;
    }
    const cutoff = Date.now() - WINDOW_MS;
    const events = await ctx.db
      .query("transaction_events")
      .withIndex("by_user_time", (q) =>
        q.eq("userId", userId).gte("createdAt", cutoff)
      )
      .collect();
    const orderCount30d = events.filter((e) => e.kind === "order_placed").length;
    const shareEvents = events.filter((e) => e.kind === "share").length;
    const alternateScore = alternateScoreFromSignals(orderCount30d, shareEvents);
    await ctx.db.patch(userId, {
      alternateScore,
      trustFootprint: {
        orderCount30d,
        lastOrderAt: events.filter((e) => e.kind === "order_placed").at(-1)
          ?.createdAt,
        shareEvents,
      },
    });
    return { alternateScore };
  },
});