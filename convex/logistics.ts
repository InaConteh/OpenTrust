import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listOpenJobs = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("logistics_jobs")
      .withIndex("by_status", (q) => q.eq("status", "open"))
      .order("desc")
      .collect();
  },
});

export const placeBid = mutation({
  args: {
    jobId: v.id("logistics_jobs"),
    courierId: v.string(),
    amountSle: v.number(),
  },
  handler: async (ctx, { jobId, courierId, amountSle }) => {
    const job = await ctx.db.get(jobId);
    if (!job || job.status !== "open") {
      throw new Error("job_not_open");
    }
    const now = Date.now();
    const bids = [
      ...job.bids,
      { courierId, amountSle, createdAt: now },
    ];
    await ctx.db.patch(jobId, { bids });
    return { ok: true as const };
  },
});
