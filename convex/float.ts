import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/** 10-day float: release wholesale + commissions after hold period (stub bookkeeping). */
export const processDueReleases = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const pending = (await ctx.db.query("float_ledger").collect()).filter(
      (r) => !r.released && r.releaseAt <= now
    );

    let released = 0;
    for (const row of pending) {
      const order = await ctx.db.get(row.orderId);
      if (!order || order.status !== "float_hold") {
        continue;
      }
      await ctx.db.patch(row._id, {
        released: true,
        disbursementNote: `Supplier wholesale settled; reseller commission ${order.commissionPct}%`,
      });
      await ctx.db.patch(order._id, { status: "disbursed" });
      released += 1;
    }
    return { released };
  },
});

export const ledgerSnapshot = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("float_ledger").collect();
    const soon = rows
      .filter((r) => !r.released)
      .sort((a, b) => a.releaseAt - b.releaseAt)
      .slice(0, 20);
    return { totalOpen: rows.filter((r) => !r.released).length, upcoming: soon };
  },
});
