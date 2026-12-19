"use client";

import React from "react";
import { TopNavBar } from "@/components/layout/TopNavBar";
import { MobileBottomNav } from "@/components/layout/AppShell";
import { MessagesWorkspace } from "@/components/messenger/MessagesWorkspace";
import { AuthModal } from "@/components/auth/AuthModal";

export default function MessagesPage() {
  return (
    <div className="min-h-screen bg-[var(--fb-canvas)] text-[var(--fb-text)]">
      <TopNavBar />
      <main className="mx-auto max-w-[1600px] px-2 pt-3 sm:px-4">
        <MessagesWorkspace />
      </main>
      <MobileBottomNav />
      <AuthModal />
    </div>
  );
}
