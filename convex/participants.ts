import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { auth } from "./auth";

export const joinMeeting = mutation({
  args: { meetingId: v.string() },
  handler: async (ctx, args) => {
    const odId = await auth.getUserId(ctx);
    if (!odId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("participants")
      .withIndex("by_meeting_id", (q) => q.eq("meetingId", args.meetingId))
      .collect();

    const alreadyJoined = existing.find(
      (p) => p.odId === odId && !p.leftAt
    );

    if (alreadyJoined) return alreadyJoined._id;

    const participant = await ctx.db.insert("participants", {
      odId,
      meetingId: args.meetingId,
      joinedAt: Date.now(),
    });

    return participant;
  },
});

export const leaveMeeting = mutation({
  args: { meetingId: v.string() },
  handler: async (ctx, args) => {
    const odId = await auth.getUserId(ctx);
    if (!odId) throw new Error("Not authenticated");

    const participants = await ctx.db
      .query("participants")
      .withIndex("by_meeting_id", (q) => q.eq("meetingId", args.meetingId))
      .collect();

    const participant = participants.find(
      (p) => p.odId === odId && !p.leftAt
    );

    if (participant) {
      await ctx.db.patch(participant._id, { leftAt: Date.now() });
    }
  },
});

export const getParticipants = query({
  args: { meetingId: v.string() },
  handler: async (ctx, args) => {
    const participants = await ctx.db
      .query("participants")
      .withIndex("by_meeting_id", (q) => q.eq("meetingId", args.meetingId))
      .collect();

    return participants.filter((p) => !p.leftAt);
  },
});
