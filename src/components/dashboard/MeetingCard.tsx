"use client";

import { Video, Plus, Calendar, Link as LinkIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MeetingCardProps {
  title: string;
  description: string;
  icon: "video" | "plus" | "calendar" | "link";
  color: "orange" | "blue" | "purple" | "yellow";
  onClick: () => void;
}

const icons = {
  video: Video,
  plus: Plus,
  calendar: Calendar,
  link: LinkIcon,
};

const colors = {
  orange: "bg-orange-500",
  blue: "bg-blue-500",
  purple: "bg-purple-500",
  yellow: "bg-yellow-500",
};

export function MeetingCard({ title, description, icon, color, onClick }: MeetingCardProps) {
  const Icon = icons[icon];

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all hover:scale-105 hover:shadow-lg",
        colors[color]
      )}
      onClick={onClick}
    >
      <CardContent className="p-6 flex flex-col gap-4 min-h-[200px]">
        <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center">
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="mt-auto">
          <h3 className="text-xl font-semibold text-white">{title}</h3>
          <p className="text-white/80 text-sm mt-1">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
