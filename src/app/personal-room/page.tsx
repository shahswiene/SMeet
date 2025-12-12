"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, Video } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function PersonalRoomPage() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const user = useQuery(api.users.currentUser, {});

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

  const personalRoomId = user?._id ? `personal-${user._id}` : "personal";
  const meetingLink = typeof window !== "undefined" 
    ? `${window.location.origin}/meeting/${personalRoomId}` 
    : "";

  const copyLink = () => {
    navigator.clipboard.writeText(meetingLink);
    toast.success("Meeting link copied to clipboard");
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />

      <main className="ml-64 p-8">
        <h1 className="text-3xl font-bold text-white mb-8">Personal Room</h1>

        <Card className="bg-slate-900 border-slate-800 max-w-2xl">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Video className="w-6 h-6" />
              Your Personal Meeting Room
            </CardTitle>
            <CardDescription>
              Share this link with others to invite them to your personal meeting room
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm text-slate-400">Meeting Link</label>
              <div className="flex gap-2">
                <div className="flex-1 bg-slate-800 rounded-lg px-4 py-3 text-slate-300 text-sm truncate">
                  {meetingLink}
                </div>
                <Button variant="outline" size="icon" onClick={copyLink}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="flex gap-4">
              <Link href={`/meeting/${personalRoomId}`}>
                <Button className="gap-2">
                  <Video className="w-4 h-4" />
                  Start Meeting
                </Button>
              </Link>
              <Button variant="outline" onClick={copyLink}>
                Copy Invitation
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
