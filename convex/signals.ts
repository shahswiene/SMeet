import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { auth } from "./auth";

export const sendSignal = mutation({
  args: {
    toUserId: v.id("users"),
    meetingId: v.string(),
    type: v.string(),
    data: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const signal = await ctx.db.insert("signals", {
      fromUserId: userId,
      toUserId: args.toUserId,
      meetingId: args.meetingId,
      type: args.type,
      data: args.data,
      createdAt: Date.now(),
    });

    return signal;
  },
});

export const getSignals = query({
  args: { meetingId: v.string() },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return [];

    const signals = await ctx.db
      .query("signals")
      .withIndex("by_target", (q) => q.eq("toUserId", userId))
      .collect();

    return signals.filter((s) => s.meetingId === args.meetingId);
  },
});

export const deleteSignal = mutation({
  args: { signalId: v.id("signals") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.signalId);
  },
});
