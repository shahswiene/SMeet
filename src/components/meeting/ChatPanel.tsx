"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, X } from "lucide-react";
import { format } from "date-fns";

interface ChatPanelProps {
  meetingId: string;
  onClose: () => void;
}

export function ChatPanel({ meetingId, onClose }: ChatPanelProps) {
  const [message, setMessage] = useState("");
  const messages = useQuery(api.messages.getMessages, { meetingId });
  const sendMessage = useMutation(api.messages.sendMessage);

  const handleSend = async () => {
    if (!message.trim()) return;

    await sendMessage({ meetingId, content: message });
    setMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col h-full">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <h3 className="font-semibold text-white">Chat</h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages?.map((msg) => (
            <div key={msg._id} className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-purple-400">User</span>
                <span className="text-xs text-slate-500">
                  {format(new Date(msg.createdAt), "HH:mm")}
                </span>
              </div>
              <p className="text-sm text-slate-300">{msg.content}</p>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-slate-800">
        <div className="flex gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button size="icon" onClick={handleSend}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
