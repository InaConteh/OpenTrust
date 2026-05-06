import { query } from "./_generated/server";

export const ecosystemOverview = query({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    const orders = await ctx.db.query("orders").collect();
    const floats = await ctx.db.query("float_ledger").collect();
    const openFloat = floats.filter((f) => !f.released).length;
    return {
      activeMerchants: users.length,
      totalOrders: orders.length,
      openFloatBookings: openFloat,
    };
  },
});

export const listMerchantsForUnderwriting = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("users").collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  },
});
