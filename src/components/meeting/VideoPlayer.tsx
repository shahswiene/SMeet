"use client";

import { useEffect, useRef } from "react";
import { MicOff, VideoOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoPlayerProps {
  stream: MediaStream | null;
  muted?: boolean;
  isLocal?: boolean;
  name?: string;
  isMicOn?: boolean;
  isVideoOn?: boolean;
}

export function VideoPlayer({
  stream,
  muted = false,
  isLocal = false,
  name = "User",
  isMicOn = true,
  isVideoOn = true,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative bg-slate-800 rounded-xl overflow-hidden aspect-video">
      {stream && isVideoOn ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          className={cn("w-full h-full object-cover", isLocal && "transform scale-x-[-1]")}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-slate-700">
          <div className="w-20 h-20 rounded-full bg-slate-600 flex items-center justify-center">
            <span className="text-2xl font-semibold text-white">
              {name.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>
      )}

      <div className="absolute bottom-3 left-3 flex items-center gap-2">
        <span className="bg-black/50 px-2 py-1 rounded text-white text-sm">
          {isLocal ? "You" : name}
        </span>
        <div className="flex gap-1">
          {!isMicOn && (
            <div className="bg-red-500 p-1 rounded">
              <MicOff className="w-3 h-3 text-white" />
            </div>
          )}
          {!isVideoOn && (
            <div className="bg-red-500 p-1 rounded">
              <VideoOff className="w-3 h-3 text-white" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
