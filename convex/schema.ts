import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    phone: v.string(),
    nin: v.optional(v.string()),
    mosipVerified: v.boolean(),
    /** Alternative score from BharatMLStack-style pipeline (0–100) */
    alternateScore: v.optional(v.number()),
    trustFootprint: v.optional(
      v.object({
        orderCount30d: v.number(),
        lastOrderAt: v.optional(v.number()),
        shareEvents: v.optional(v.number()),
      })
    ),
    createdAt: v.number(),
  })
    .index("by_phone", ["phone"])
    .index("by_nin", ["nin"]),

  products: defineTable({
    sku: v.string(),
    name: v.string(),
    wholesalePriceSle: v.number(),
    retailCashPriceSle: v.number(),
    commissionMinPct: v.number(),
    commissionMaxPct: v.number(),
    iconKey: v.optional(v.string()),
  }).index("by_sku", ["sku"]),

  /** Raw commerce events for 30-day BNPL history */
  transaction_events: defineTable({
    userId: v.id("users"),
    kind: v.union(
      v.literal("order_placed"),
      v.literal("share"),
      v.literal("payment_settled")
    ),
    amountSle: v.optional(v.number()),
    productId: v.optional(v.id("products")),
    metadata: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user_time", ["userId", "createdAt"])
    .index("by_user", ["userId"]),

  orders: defineTable({
    userId: v.id("users"),
    productId: v.id("products"),
    qty: v.number(),
    cashPriceSle: v.number(),
    digitalPriceSle: v.number(),
    /** National Payment Switch / mobile money reference (mock) */
    mobileMoneyRef: v.string(),
    status: v.union(
      v.literal("float_hold"),
      v.literal("disbursed"),
      v.literal("pending")
    ),
    floatReleaseAt: v.number(),
    commissionPct: v.number(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"]),

  float_ledger: defineTable({
    orderId: v.id("orders"),
    amountSle: v.number(),
    releaseAt: v.number(),
    released: v.boolean(),
    /** After release: supplier / reseller split recorded */
    disbursementNote: v.optional(v.string()),
  })
    .index("by_release", ["releaseAt", "released"])
    .index("by_order", ["orderId"]),

  otp_challenges: defineTable({
    phone: v.string(),
    code: v.string(),
    expiresAt: v.number(),
  }).index("by_phone", ["phone"]),

  logistics_jobs: defineTable({
    orderId: v.id("orders"),
    originLabel: v.string(),
    destLabel: v.string(),
    payloadSummary: v.string(),
    status: v.union(
      v.literal("open"),
      v.literal("assigned"),
      v.literal("delivered")
    ),
    bids: v.array(
      v.object({
        courierId: v.string(),
        amountSle: v.number(),
        createdAt: v.number(),
      })
    ),
    createdAt: v.number(),
  })
    .index("by_status", ["status"]),

  device_plans: defineTable({
    userId: v.id("users"),
    deviceId: v.string(),
    dailyAmountSle: v.number(),
    balanceSle: v.number(),
    locked: v.boolean(),
    lastPaymentAt: v.optional(v.number()),
  }).index("by_user", ["userId"]),

  credit_limits: defineTable({
    userId: v.id("users"),
    limitSle: v.number(),
    windowStart: v.number(),
    source: v.union(
      v.literal("bharatml_heuristic"),
      v.literal("manual")
    ),
  }).index("by_user", ["userId"]),
});
