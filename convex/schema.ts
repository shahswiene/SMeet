import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,

  meetings: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    hostId: v.id("users"),
    meetingId: v.string(),
    startsAt: v.optional(v.number()),
    status: v.union(
      v.literal("scheduled"),
      v.literal("ongoing"),
      v.literal("ended")
    ),
    type: v.union(
      v.literal("instant"),
      v.literal("scheduled"),
      v.literal("personal")
    ),
  })
    .index("by_meeting_id", ["meetingId"])
    .index("by_host_id", ["hostId"])
    .index("by_status", ["status"]),

  participants: defineTable({
    odId: v.id("users"),
    meetingId: v.string(),
    joinedAt: v.number(),
    leftAt: v.optional(v.number()),
  })
    .index("by_meeting_id", ["meetingId"])
    .index("by_user_id", ["odId"]),

  messages: defineTable({
    senderId: v.id("users"),
    meetingId: v.string(),
    content: v.string(),
    createdAt: v.number(),
  })
    .index("by_meeting_id", ["meetingId"]),

  signals: defineTable({
    fromUserId: v.id("users"),
    toUserId: v.id("users"),
    meetingId: v.string(),
    type: v.string(),
    data: v.string(),
    createdAt: v.number(),
  })
    .index("by_meeting_id", ["meetingId"])
    .index("by_target", ["toUserId"]),
});
