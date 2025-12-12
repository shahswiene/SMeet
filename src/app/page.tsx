"use client";

import { useConvexAuth } from "convex/react";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { HomePage } from "@/components/home/HomePage";

export default function Home() {
  const { isAuthenticated, isLoading } = useConvexAuth();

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

  return <HomePage />;
}
