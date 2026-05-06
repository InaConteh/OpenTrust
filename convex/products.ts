import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const DEMO_PRODUCTS = [
  {
    sku: "RICE-25KG",
    name: "Rice (bulk)",
    wholesalePriceSle: 850,
    retailCashPriceSle: 1000,
    commissionMinPct: 10,
    commissionMaxPct: 18,
    iconKey: "grain",
  },
  {
    sku: "OIL-5L",
    name: "Cooking oil",
    wholesalePriceSle: 420,
    retailCashPriceSle: 500,
    commissionMinPct: 12,
    commissionMaxPct: 22,
    iconKey: "oil",
  },
  {
    sku: "FLOUR-12KG",
    name: "Flour",
    wholesalePriceSle: 310,
    retailCashPriceSle: 380,
    commissionMinPct: 10,
    commissionMaxPct: 20,
    iconKey: "flour",
  },
] as const;

export const list = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("products").collect();
    return rows;
  },
});

export const seedDemoCatalog = mutation({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("products").collect();
    if (rows.length > 0) {
      return { inserted: 0 as const };
    }
    for (const p of DEMO_PRODUCTS) {
      await ctx.db.insert("products", { ...p });
    }
    return { inserted: DEMO_PRODUCTS.length as const };
  },
});

export const getById = query({
  args: { productId: v.id("products") },
  handler: async (ctx, { productId }) => {
    return await ctx.db.get(productId);
  },
});
