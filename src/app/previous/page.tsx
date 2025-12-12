"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Video } from "lucide-react";

export default function PreviousPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const meetings = useQuery(api.meetings.getPreviousMeetings, {});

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
        <h1 className="text-3xl font-bold text-white mb-8">Previous Meetings</h1>

        {meetings?.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-400">No previous meetings</h2>
            <p className="text-slate-500 mt-2">Your ended meetings will appear here</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {meetings?.map((meeting) => (
              <Card key={meeting._id} className="bg-slate-900 border-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center">
                      <Video className="w-6 h-6 text-slate-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{meeting.title}</h3>
                      <p className="text-slate-400 text-sm">Ended</p>
                    </div>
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
