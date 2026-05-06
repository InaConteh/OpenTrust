import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
const OTP_TTL_MS = 10 * 60 * 1000;

function normalizePhone(phone: string) {
  return phone.replace(/\s+/g, "");
}

export const sendOtp = mutation({
  args: { phone: v.string() },
  handler: async (ctx, { phone }) => {
    const p = normalizePhone(phone);
    const now = Date.now();
    const code = "000000";
    const existing = await ctx.db
      .query("otp_challenges")
      .withIndex("by_phone", (q) => q.eq("phone", p))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, {
        code,
        expiresAt: now + OTP_TTL_MS,
      });
    } else {
      await ctx.db.insert("otp_challenges", {
        phone: p,
        code,
        expiresAt: now + OTP_TTL_MS,
      });
    }
    return { ok: true as const, devHint: "Use code 000000 in development." };
  },
});

export const verifyOtp = mutation({
  args: { phone: v.string(), code: v.string() },
  handler: async (ctx, { phone, code }) => {
    const p = normalizePhone(phone);
    const now = Date.now();
    const row = await ctx.db
      .query("otp_challenges")
      .withIndex("by_phone", (q) => q.eq("phone", p))
      .first();
    if (!row || row.expiresAt < now) {
      return { ok: false as const, error: "expired_or_missing" as const };
    }
    if (row.code !== code.trim()) {
      return { ok: false as const, error: "invalid_code" as const };
    }
    let user = await ctx.db
      .query("users")
      .withIndex("by_phone", (q) => q.eq("phone", p))
      .first();
    if (!user) {
      const id = await ctx.db.insert("users", {
        phone: p,
        mosipVerified: false,
        createdAt: now,
        trustFootprint: { orderCount30d: 0 },
      });
      user = (await ctx.db.get(id))!;
    }
    await ctx.db.delete(row._id);
    return { ok: true as const, userId: user._id };
  },
});

export const getUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db.get(userId);
  },
});
