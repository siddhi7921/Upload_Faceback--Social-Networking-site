"use client";

import React, { useState } from "react";
import { Maximize2, Minus, Send, Smile, X } from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";

export function MessengerDock() {
  const {
    data,
    activeRoute,
    setActiveRoute,
    openChatIds,
    minimizedChatIds,
    openChatWindow,
    closeChatWindow,
    toggleMinimizeChat,
    mutateApi,
  } = useFaceback();

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const viewerId = data?.viewer.userId ?? "";

  if (activeRoute === "MESSAGES" || openChatIds.length === 0) return null;

  const activeWindows = openChatIds.filter((id) => !minimizedChatIds.includes(id));
  const minimizedHeads = openChatIds.filter((id) => minimizedChatIds.includes(id));

  return (
    <div className="fixed right-4 bottom-16 z-40 hidden items-end gap-3 md:bottom-0 md:flex">
      {/* Minimized Chat Heads */}
      <div className="flex flex-col gap-2 pb-3">
        {minimizedHeads.map((id) => {
          const conv = data?.conversations.find((c) => c.id === id);
          if (!conv) return null;
          const peer = conv.participants.find((p) => p.id !== viewerId);
          return (
            <button
              key={id}
              type="button"
              onClick={() => openChatWindow(id)}
              title={conv.title}
              className="relative cursor-pointer"
            >
              <img
                src={peer?.avatar || "/images/profile-pic.jpg"}
                alt={conv.title}
                className="h-12 w-12 rounded-full border-2 border-[#1877F2] object-cover shadow-xl"
              />
              {peer?.isOnline && (
                <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
              )}
            </button>
          );
        })}
      </div>

      {/* Up to 3 Floating Mini-Chat Windows */}
      {activeWindows.map((id) => {
        const conv = data?.conversations.find((c) => c.id === id);
        if (!conv) return null;
        const peer = conv.participants.find((p) => p.id !== viewerId);
        const draft = drafts[id] ?? "";

        return (
          <div
            key={id}
            className="fb-card flex h-[410px] w-[320px] flex-col overflow-hidden rounded-b-none shadow-2xl"
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-3 py-2 text-white"
              style={{ backgroundColor: conv.themeColor }}
            >
              <div className="flex min-w-0 items-center gap-2">
                <img
                  src={peer?.avatar || "/images/profile-pic.jpg"}
                  alt={conv.title}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">{conv.title}</div>
                  <div className="text-[10px] text-white/85">
                    {peer?.isOnline ? "Active now" : "Offline"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveRoute("MESSAGES")}
                  title="Open full Messenger"
                  className="cursor-pointer rounded p-1 hover:bg-white/20"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleMinimizeChat(id)}
                  title="Minimize"
                  className="cursor-pointer rounded p-1 hover:bg-white/20"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => closeChatWindow(id)}
                  title="Close"
                  className="cursor-pointer rounded p-1 hover:bg-white/20"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-2 overflow-y-auto p-3 text-xs">
              {conv.messages.map((msg) => {
                const mine = msg.senderId === viewerId;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
                  >
                    {msg.sharedListing && (
                      <div className="fb-card mb-1 w-48 overflow-hidden text-left">
                        <img
                          src={msg.sharedListing.imageUrl}
                          alt={msg.sharedListing.title}
                          className="h-20 w-full object-cover"
                        />
                        <div className="p-2">
                          <div className="truncate font-bold">{msg.sharedListing.title}</div>
                          <div className="text-[#1877F2]">
                            ${(msg.sharedListing.priceCents / 100).toFixed(0)}
                          </div>
                        </div>
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] rounded-2xl px-3 py-2 ${
                        mine ? "text-white" : "fb-input"
                      }`}
                      style={mine ? { backgroundColor: conv.themeColor } : undefined}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                setDrafts((prev) => ({ ...prev, [id]: "" }));
                await mutateApi("/api/messages", {
                  action: "send_message",
                  conversationId: id,
                  content: draft.trim(),
                });
              }}
              className="flex items-center gap-1.5 border-t border-[var(--fb-divider)] p-2"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDrafts((prev) => ({ ...prev, [id]: e.target.value }))}
                placeholder="Aa"
                className="fb-input flex-1 rounded-full px-3 py-1.5 text-xs outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  void mutateApi("/api/messages", {
                    action: "send_message",
                    conversationId: id,
                    content: conv.defaultEmoji,
                  })
                }
                className="cursor-pointer px-1 text-base"
                title={`Send ${conv.defaultEmoji}`}
              >
                {conv.defaultEmoji}
              </button>
              <button
                type="submit"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white"
                style={{ backgroundColor: conv.themeColor }}
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        );
      })}
    </div>
  );
}
