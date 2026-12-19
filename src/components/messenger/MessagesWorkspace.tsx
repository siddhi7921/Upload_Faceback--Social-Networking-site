"use client";

import React, { useMemo, useState } from "react";
import {
  Archive,
  BellOff,
  CheckCheck,
  ImagePlus,
  Mic,
  Palette,
  Paperclip,
  Reply,
  Search,
  Send,
  ShieldBan,
  Smile,
  X,
} from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";

const CHAT_COLORS = ["#1877F2", "#7C3AED", "#EC4899", "#059669", "#EA580C"];
const QUICK_EMOJIS = ["👍", "❤️", "😂", "😮", "🚀", "🔥"];

export function MessagesWorkspace() {
  const { data, mutateApi } = useFaceback();
  const viewer = data?.viewer;
  const conversations = data?.conversations ?? [];

  const [selectedId, setSelectedId] = useState<string>(conversations[0]?.id ?? "");
  const [text, setText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [inChatSearch, setInChatSearch] = useState("");
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentType, setAttachmentType] = useState<"IMAGE" | "FILE" | "VOICE">("IMAGE");
  const [showArchived, setShowArchived] = useState(false);

  const activeConv = useMemo(
    () =>
      conversations.find((c) => c.id === selectedId) ??
      conversations[0] ??
      null,
    [conversations, selectedId]
  );

  const filteredConversations = conversations.filter(
    (c) =>
      c.isArchived === showArchived &&
      c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!viewer) return null;

  const peer = activeConv?.participants.find((p) => p.id !== viewer.userId);
  const replyTarget = activeConv?.messages.find((m) => m.id === replyToId);

  const visibleMessages = (activeConv?.messages ?? []).filter((m) =>
    inChatSearch.trim()
      ? m.content.toLowerCase().includes(inChatSearch.toLowerCase())
      : true
  );

  const sharedMedia = (activeConv?.messages ?? []).filter(
    (m) => m.attachmentUrl || m.sharedListing
  );

  return (
    <div className="mx-auto grid h-[calc(100vh-88px)] max-w-[1360px] gap-3 pb-14 md:grid-cols-[300px_1fr] lg:grid-cols-[300px_1fr_290px] lg:pb-3">
      {/* Pane 1: Conversations List */}
      <aside className="fb-card flex flex-col overflow-hidden">
        <div className="border-b border-[var(--fb-divider)] p-3">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xl font-bold">Chats</h2>
            <button
              type="button"
              onClick={() => setShowArchived((a) => !a)}
              className="fb-input flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
            >
              <Archive className="h-3.5 w-3.5" />
              {showArchived ? "Inbox" : "Archived"}
            </button>
          </div>
          <div className="fb-input flex items-center gap-2 rounded-full px-3 py-1.5 text-sm">
            <Search className="h-4 w-4 text-[var(--fb-text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Messenger"
              className="w-full bg-transparent outline-none"
            />
          </div>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {filteredConversations.map((c) => {
            const p = c.participants.find((u) => u.id !== viewer.userId);
            const last = c.messages[c.messages.length - 1];
            const active = c.id === activeConv?.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedId(c.id);
                  void mutateApi("/api/messages", {
                    action: "mark_seen",
                    conversationId: c.id,
                  });
                }}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl p-2.5 text-left ${
                  active ? "bg-[#1877F2]/12" : "fb-hover"
                }`}
              >
                <div className="relative">
                  <img
                    src={p?.avatar || "/images/profile-pic.jpg"}
                    alt={c.title}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  {p?.isOnline && (
                    <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-[var(--fb-card)]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{c.title}</div>
                  <div className="truncate text-xs text-[var(--fb-text-secondary)]">
                    {last ? `${last.senderName.split(" ")[0]}: ${last.content}` : "No messages yet"}
                  </div>
                </div>
                {c.unreadCount > 0 && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1877F2]" />
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Pane 2: Active Chat Thread */}
      <section className="fb-card flex flex-col overflow-hidden">
        {activeConv ? (
          <>
            <div className="flex items-center justify-between border-b border-[var(--fb-divider)] px-4 py-3">
              <div className="flex items-center gap-3">
                <img
                  src={peer?.avatar || "/images/profile-pic.jpg"}
                  alt={activeConv.title}
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div>
                  <div className="font-bold">{activeConv.title}</div>
                  <div className="text-xs text-[var(--fb-text-secondary)]">
                    {peer?.isOnline ? "Active now" : "Offline"}
                    {activeConv.typingUserIds.length > 0 ? " • Typing..." : ""}
                  </div>
                </div>
              </div>
              <div className="fb-input flex items-center gap-1.5 rounded-full px-3 py-1 text-xs">
                <Search className="h-3.5 w-3.5 text-[var(--fb-text-secondary)]" />
                <input
                  type="text"
                  value={inChatSearch}
                  onChange={(e) => setInChatSearch(e.target.value)}
                  placeholder="Find in chat"
                  className="w-28 bg-transparent outline-none"
                />
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
              {visibleMessages.map((msg) => {
                const mine = msg.senderId === viewer.userId;
                return (
                  <div
                    key={msg.id}
                    className={`group flex flex-col ${mine ? "items-end" : "items-start"}`}
                  >
                    {msg.replyTo && (
                      <div className="fb-input mb-1 rounded-lg px-2.5 py-1 text-[11px] text-[var(--fb-text-secondary)]">
                        Replying to <strong>{msg.replyTo.senderName}</strong>: {msg.replyTo.content}
                      </div>
                    )}
                    {msg.sharedListing && (
                      <div className="fb-card mb-1 w-60 overflow-hidden text-xs">
                        <img
                          src={msg.sharedListing.imageUrl}
                          alt={msg.sharedListing.title}
                          className="h-28 w-full object-cover"
                        />
                        <div className="p-2">
                          <div className="font-bold">{msg.sharedListing.title}</div>
                          <div className="text-[#1877F2]">
                            ${(msg.sharedListing.priceCents / 100).toFixed(0)}
                          </div>
                        </div>
                      </div>
                    )}
                    {msg.attachmentUrl && (
                      <div className="mb-1 overflow-hidden rounded-xl border border-[var(--fb-divider)]">
                        {msg.attachmentType === "IMAGE" ? (
                          <img src={msg.attachmentUrl} alt="Attachment" className="max-h-52 object-cover" />
                        ) : (
                          <div className="fb-input flex items-center gap-2 px-3 py-2 text-xs">
                            <Paperclip className="h-4 w-4" />
                            <span>{msg.attachmentUrl}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-1.5">
                      {!mine && (
                        <img
                          src={msg.senderAvatar}
                          alt={msg.senderName}
                          className="h-7 w-7 rounded-full object-cover"
                        />
                      )}
                      <div
                        className={`relative max-w-md rounded-2xl px-3.5 py-2 ${
                          mine ? "text-white" : "fb-input"
                        }`}
                        style={mine ? { backgroundColor: activeConv.themeColor } : undefined}
                      >
                        {msg.content}
                        {Object.values(msg.reactions).length > 0 && (
                          <span className="fb-card absolute -right-2 -bottom-2 rounded-full px-1.5 text-xs">
                            {Object.values(msg.reactions).join("")}
                          </span>
                        )}
                      </div>

                      <div className="hidden gap-1 group-hover:flex">
                        <button
                          type="button"
                          onClick={() => setReplyToId(msg.id)}
                          className="fb-input cursor-pointer rounded-full p-1"
                          title="Reply"
                        >
                          <Reply className="h-3.5 w-3.5" />
                        </button>
                        {QUICK_EMOJIS.slice(0, 3).map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() =>
                              void mutateApi("/api/messages", {
                                action: "react_message",
                                conversationId: activeConv.id,
                                messageId: msg.id,
                                emoji: em,
                              })
                            }
                            className="cursor-pointer text-xs hover:scale-125"
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>

                    {mine && msg.seenByIds.length > 1 && (
                      <div className="mt-0.5 flex items-center gap-1 text-[10px] text-[var(--fb-text-secondary)]">
                        <CheckCheck className="h-3 w-3 text-[#1877F2]" /> Seen
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {replyTarget && (
              <div className="fb-input flex items-center justify-between border-t border-[var(--fb-divider)] px-4 py-1.5 text-xs">
                <span>
                  Replying to <strong>{replyTarget.senderName}</strong>: {replyTarget.content}
                </span>
                <button type="button" onClick={() => setReplyToId(null)}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!text.trim() && !attachmentUrl.trim()) return;
                await mutateApi("/api/messages", {
                  action: "send_message",
                  conversationId: activeConv.id,
                  content: text.trim(),
                  replyToId: replyToId ?? undefined,
                  attachmentUrl: attachmentUrl.trim() || undefined,
                  attachmentType: attachmentUrl.trim() ? attachmentType : undefined,
                });
                setText("");
                setReplyToId(null);
                setAttachmentUrl("");
              }}
              className="flex items-center gap-2 border-t border-[var(--fb-divider)] p-3"
            >
              <button
                type="button"
                onClick={() => {
                  setAttachmentType("VOICE");
                  setAttachmentUrl("Voice note (0:08)");
                }}
                className="fb-input cursor-pointer rounded-full p-2 text-[#1877F2]"
                title="Attach voice note"
              >
                <Mic className="h-4 w-4" />
              </button>
              <input
                type="url"
                value={attachmentUrl}
                onChange={(e) => {
                  setAttachmentType("IMAGE");
                  setAttachmentUrl(e.target.value);
                }}
                placeholder="Image URL"
                className="fb-input hidden w-32 rounded-full px-3 py-1.5 text-xs outline-none sm:block"
              />
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Aa"
                className="fb-input flex-1 rounded-full px-4 py-2 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  void mutateApi("/api/messages", {
                    action: "send_message",
                    conversationId: activeConv.id,
                    content: activeConv.defaultEmoji,
                  })
                }
                className="cursor-pointer text-xl"
              >
                {activeConv.defaultEmoji}
              </button>
              <button
                type="submit"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white"
                style={{ backgroundColor: activeConv.themeColor }}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-[var(--fb-text-secondary)]">
            Select a conversation to start messaging.
          </div>
        )}
      </section>

      {/* Pane 3: Chat Details & Shared Media */}
      {activeConv && (
        <aside className="fb-card hidden flex-col space-y-4 overflow-y-auto p-4 text-sm lg:flex">
          <div className="flex flex-col items-center text-center">
            <img
              src={peer?.avatar || "/images/profile-pic.jpg"}
              alt={activeConv.title}
              className="mb-2 h-16 w-16 rounded-full object-cover"
            />
            <div className="font-bold">{activeConv.title}</div>
            <div className="text-xs text-[var(--fb-text-secondary)]">
              {activeConv.isGroup ? `${activeConv.participants.length} members` : "Encrypted chat"}
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--fb-divider)] pt-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[var(--fb-text-secondary)]">
              <Palette className="h-3.5 w-3.5" /> Chat Theme Color
            </div>
            <div className="flex gap-2">
              {CHAT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() =>
                    void mutateApi("/api/messages", {
                      action: "update_theme",
                      conversationId: activeConv.id,
                      themeColor: color,
                    })
                  }
                  className={`h-7 w-7 cursor-pointer rounded-full ${
                    activeConv.themeColor === color ? "ring-2 ring-offset-2" : ""
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2 text-xs font-semibold uppercase text-[var(--fb-text-secondary)]">
              <Smile className="h-3.5 w-3.5" /> Default Emoji
            </div>
            <div className="flex gap-2">
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() =>
                    void mutateApi("/api/messages", {
                      action: "update_theme",
                      conversationId: activeConv.id,
                      defaultEmoji: em,
                    })
                  }
                  className={`cursor-pointer rounded-lg p-1.5 text-lg ${
                    activeConv.defaultEmoji === em ? "bg-[#1877F2]/15" : "fb-hover"
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1 border-t border-[var(--fb-divider)] pt-3 text-xs">
            <button
              type="button"
              onClick={() =>
                void mutateApi("/api/messages", {
                  action: "toggle_mute",
                  conversationId: activeConv.id,
                })
              }
              className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left"
            >
              <BellOff className="h-4 w-4" />
              <span>{activeConv.isMuted ? "Unmute notifications" : "Mute notifications"}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                void mutateApi("/api/messages", {
                  action: "toggle_archive",
                  conversationId: activeConv.id,
                })
              }
              className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left"
            >
              <Archive className="h-4 w-4" />
              <span>{activeConv.isArchived ? "Move to Inbox" : "Archive chat"}</span>
            </button>
            {peer && (
              <button
                type="button"
                onClick={() =>
                  void mutateApi("/api/friends", {
                    action: "block",
                    targetUserId: peer.id,
                  })
                }
                className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left text-rose-500"
              >
                <ShieldBan className="h-4 w-4" />
                <span>Block {peer.name}</span>
              </button>
            )}
          </div>

          <div className="border-t border-[var(--fb-divider)] pt-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase text-[var(--fb-text-secondary)]">
              <ImagePlus className="h-3.5 w-3.5" /> Shared Media ({sharedMedia.length})
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {sharedMedia.map((m) => (
                <div key={m.id} className="overflow-hidden rounded-lg border border-[var(--fb-divider)]">
                  <img
                    src={m.attachmentUrl || m.sharedListing?.imageUrl || "/images/profile-pic.jpg"}
                    alt="Shared"
                    className="h-20 w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
