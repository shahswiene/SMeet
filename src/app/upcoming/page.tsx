"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Video } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";

export default function UpcomingPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const meetings = useQuery(api.meetings.getUpcomingMeetings, {});

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />

      <main className="ml-64 p-8">
        <h1 className="text-3xl font-bold text-white mb-8">Upcoming Meetings</h1>

        {meetings?.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-400">No upcoming meetings</h2>
            <p className="text-slate-500 mt-2">Schedule a meeting to see it here</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {meetings?.map((meeting) => (
              <Card key={meeting._id} className="bg-slate-900 border-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-purple-600 flex items-center justify-center">
                        <Video className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">{meeting.title}</h3>
                        <div className="flex items-center gap-4 mt-1 text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {meeting.startsAt && format(new Date(meeting.startsAt), "MMM d, yyyy")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {meeting.startsAt && format(new Date(meeting.startsAt), "HH:mm")}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Link href={`/meeting/${meeting.meetingId}`}>
                      <Button>Start</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
