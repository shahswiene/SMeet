import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { auth } from "./auth";

export const sendMessage = mutation({
  args: {
    meetingId: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const message = await ctx.db.insert("messages", {
      senderId: userId,
      meetingId: args.meetingId,
      content: args.content,
      createdAt: Date.now(),
    });

    return message;
  },
});

export const getMessages = query({
  args: { meetingId: v.string() },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_meeting_id", (q) => q.eq("meetingId", args.meetingId))
      .collect();

    return messages;
  },
});
