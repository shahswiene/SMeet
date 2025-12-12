"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useMediaStream } from "@/hooks/useMediaStream";
import { VideoPlayer } from "@/components/meeting/VideoPlayer";
import { MeetingControls } from "@/components/meeting/MeetingControls";
import { ChatPanel } from "@/components/meeting/ChatPanel";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function MeetingPage() {
  const params = useParams();
  const router = useRouter();
  const meetingId = params.id as string;
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();

  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);

  const meeting = useQuery(api.meetings.getMeeting, { meetingId });
  const joinMeeting = useMutation(api.participants.joinMeeting);
  const leaveMeeting = useMutation(api.participants.leaveMeeting);

  const {
    localStream,
    isMicOn,
    isVideoOn,
    isScreenSharing,
    startMedia,
    stopMedia,
    toggleMic,
    toggleVideo,
    toggleScreenShare,
  } = useMediaStream();

  useEffect(() => {
    if (hasJoined && !localStream) {
      startMedia();
    }
  }, [hasJoined, localStream, startMedia]);

  const handleJoin = async () => {
    try {
      await startMedia();
      await joinMeeting({ meetingId });
      setHasJoined(true);
    } catch (error) {
      toast.error("Failed to join meeting");
      console.error(error);
    }
  };

  const handleLeave = async () => {
    try {
      await leaveMeeting({ meetingId });
      stopMedia();
      router.push("/");
    } catch (error) {
      console.error(error);
      router.push("/");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  if (!hasJoined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center space-y-6">
          <h1 className="text-3xl font-bold text-white">Ready to join?</h1>
          <p className="text-slate-400">
            {meeting?.title || "Meeting"}
          </p>
          <div className="w-96 aspect-video bg-slate-800 rounded-xl overflow-hidden">
            <VideoPlayer
              stream={localStream}
              muted={true}
              isLocal={true}
              isMicOn={isMicOn}
              isVideoOn={isVideoOn}
            />
          </div>
          <div className="flex gap-4 justify-center">
            <Button variant="outline" onClick={() => router.push("/")}>
              Cancel
            </Button>
            <Button onClick={handleJoin}>
              Join Meeting
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex">
      <div className="flex-1 flex flex-col">
        <div className="flex-1 p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full">
            <VideoPlayer
              stream={localStream}
              muted={true}
              isLocal={true}
              name="You"
              isMicOn={isMicOn}
              isVideoOn={isVideoOn}
            />
          </div>
        </div>

        <div className="p-4 flex justify-center">
          <MeetingControls
            isMicOn={isMicOn}
            isVideoOn={isVideoOn}
            isScreenSharing={isScreenSharing}
            onToggleMic={toggleMic}
            onToggleVideo={toggleVideo}
            onToggleScreenShare={toggleScreenShare}
            onToggleChat={() => setShowChat(!showChat)}
            onToggleParticipants={() => setShowParticipants(!showParticipants)}
            onLeave={handleLeave}
          />
        </div>
      </div>

      {showChat && (
        <ChatPanel meetingId={meetingId} onClose={() => setShowChat(false)} />
      )}
    </div>
  );
}
