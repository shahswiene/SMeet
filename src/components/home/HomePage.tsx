"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { v4 as uuidv4 } from "uuid";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { MeetingCard } from "@/components/dashboard/MeetingCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { format } from "date-fns";

export function HomePage() {
  const router = useRouter();
  const createMeeting = useMutation(api.meetings.createMeeting);
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [joinLink, setJoinLink] = useState("");
  const [scheduleTitle, setScheduleTitle] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");

  const now = new Date();

  const handleNewMeeting = async () => {
    try {
      const meetingId = uuidv4();
      await createMeeting({
        title: "Instant Meeting",
        meetingId,
        type: "instant",
      });
      router.push(`/meeting/${meetingId}`);
    } catch (error) {
      toast.error("Failed to create meeting");
      console.error(error);
    }
  };

  const handleJoinMeeting = () => {
    if (!joinLink.trim()) {
      toast.error("Please enter a meeting link");
      return;
    }

    const meetingId = joinLink.includes("/meeting/")
      ? joinLink.split("/meeting/")[1]
      : joinLink;

    router.push(`/meeting/${meetingId}`);
    setShowJoinDialog(false);
  };

  const handleScheduleMeeting = async () => {
    if (!scheduleTitle.trim() || !scheduleDate || !scheduleTime) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      const meetingId = uuidv4();
      const startsAt = new Date(`${scheduleDate}T${scheduleTime}`).getTime();

      await createMeeting({
        title: scheduleTitle,
        meetingId,
        type: "scheduled",
        startsAt,
      });

      toast.success("Meeting scheduled successfully");
      setShowScheduleDialog(false);
      setScheduleTitle("");
      setScheduleDate("");
      setScheduleTime("");
    } catch (error) {
      toast.error("Failed to schedule meeting");
      console.error(error);
    }
  };

  const copyPersonalLink = () => {
    const link = `${window.location.origin}/meeting/personal`;
    navigator.clipboard.writeText(link);
    toast.success("Personal meeting link copied to clipboard");
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />

      <main className="ml-64 p-8">
        <div className="mb-8 p-8 rounded-2xl bg-gradient-to-r from-purple-900 via-purple-800 to-blue-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-200 text-lg">
                {format(now, "EEEE, MMMM d, yyyy")}
              </p>
              <h1 className="text-5xl font-bold text-white mt-2">
                {format(now, "HH:mm")}
              </h1>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MeetingCard
            title="New Meeting"
            description="Start an instant meeting"
            icon="plus"
            color="orange"
            onClick={handleNewMeeting}
          />
          <MeetingCard
            title="Join Meeting"
            description="via invitation link"
            icon="video"
            color="blue"
            onClick={() => setShowJoinDialog(true)}
          />
          <MeetingCard
            title="Schedule Meeting"
            description="Plan your meeting"
            icon="calendar"
            color="purple"
            onClick={() => setShowScheduleDialog(true)}
          />
          <MeetingCard
            title="Personal Room"
            description="Your personal meeting space"
            icon="link"
            color="yellow"
            onClick={copyPersonalLink}
          />
        </div>
      </main>

      <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Join Meeting</DialogTitle>
            <DialogDescription>
              Enter the meeting link or ID to join
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              placeholder="Meeting link or ID"
              value={joinLink}
              onChange={(e) => setJoinLink(e.target.value)}
            />
            <Button className="w-full" onClick={handleJoinMeeting}>
              Join Meeting
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Meeting</DialogTitle>
            <DialogDescription>
              Set up a meeting for later
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              placeholder="Meeting title"
              value={scheduleTitle}
              onChange={(e) => setScheduleTitle(e.target.value)}
            />
            <Input
              type="date"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
            />
            <Input
              type="time"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(e.target.value)}
            />
            <Button className="w-full" onClick={handleScheduleMeeting}>
              Schedule Meeting
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
