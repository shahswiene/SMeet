import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { auth } from "./auth";

export const createMeeting = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    meetingId: v.string(),
    startsAt: v.optional(v.number()),
    type: v.union(
      v.literal("instant"),
      v.literal("scheduled"),
      v.literal("personal")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const meeting = await ctx.db.insert("meetings", {
      title: args.title,
      description: args.description,
      hostId: userId,
      meetingId: args.meetingId,
      startsAt: args.startsAt,
      status: args.type === "scheduled" ? "scheduled" : "ongoing",
      type: args.type,
    });

    return meeting;
  },
});

export const getMeeting = query({
  args: { meetingId: v.string() },
  handler: async (ctx, args) => {
    const meeting = await ctx.db
      .query("meetings")
      .withIndex("by_meeting_id", (q) => q.eq("meetingId", args.meetingId))
      .first();

    return meeting;
  },
});

export const getUserMeetings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return [];

    const meetings = await ctx.db
      .query("meetings")
      .withIndex("by_host_id", (q) => q.eq("hostId", userId))
      .collect();

    return meetings;
  },
});

export const getUpcomingMeetings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return [];

    const now = Date.now();
    const meetings = await ctx.db
      .query("meetings")
      .withIndex("by_host_id", (q) => q.eq("hostId", userId))
      .collect();

    return meetings.filter(
      (m) => m.status === "scheduled" && m.startsAt && m.startsAt > now
    );
  },
});

export const getPreviousMeetings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return [];

    const meetings = await ctx.db
      .query("meetings")
      .withIndex("by_host_id", (q) => q.eq("hostId", userId))
      .collect();

    return meetings.filter((m) => m.status === "ended");
  },
});

export const updateMeetingStatus = mutation({
  args: {
    meetingId: v.string(),
    status: v.union(
      v.literal("scheduled"),
      v.literal("ongoing"),
      v.literal("ended")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const meeting = await ctx.db
      .query("meetings")
      .withIndex("by_meeting_id", (q) => q.eq("meetingId", args.meetingId))
      .first();

    if (!meeting) throw new Error("Meeting not found");

    await ctx.db.patch(meeting._id, { status: args.status });
    return meeting._id;
  },
});

export const deleteMeeting = mutation({
  args: { meetingId: v.string() },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const meeting = await ctx.db
      .query("meetings")
      .withIndex("by_meeting_id", (q) => q.eq("meetingId", args.meetingId))
      .first();

    if (!meeting) throw new Error("Meeting not found");
    if (meeting.hostId !== userId) throw new Error("Not authorized");

    await ctx.db.delete(meeting._id);
  },
});
