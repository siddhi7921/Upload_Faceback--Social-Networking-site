"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, MessageCircle, Send, ThumbsUp, X } from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";
import {
  getReactionMeta,
  ReactionDock,
  TopReactionBadges,
} from "@/components/ui/ReactionIcons";
import type { ReactionType } from "@/types/social";

export function MediaLightbox() {
  const { data, lightboxPost, lightboxMediaIndex, openLightbox, closeLightbox, mutateApi } =
    useFaceback();
  const [commentText, setCommentText] = useState("");
  const [showDock, setShowDock] = useState(false);

  if (!lightboxPost || lightboxPost.media.length === 0) return null;

  const currentIndex = Math.min(lightboxMediaIndex, lightboxPost.media.length - 1);
  const currentMedia = lightboxPost.media[currentIndex];
  const viewerId = data?.viewer.userId ?? "";
  const viewerReaction = lightboxPost.reactions[viewerId];
  const reactionMeta = getReactionMeta(viewerReaction);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/95 lg:flex-row">
      {/* Media Canvas */}
      <div className="relative flex flex-1 items-center justify-center bg-black p-4">
        <button
          type="button"
          onClick={closeLightbox}
          className="absolute top-4 left-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>

        {lightboxPost.media.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                openLightbox(
                  lightboxPost,
                  (currentIndex - 1 + lightboxPost.media.length) % lightboxPost.media.length
                )
              }
              className="absolute left-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() =>
                openLightbox(lightboxPost, (currentIndex + 1) % lightboxPost.media.length)
              }
              className="absolute right-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        {currentMedia.mediaType === "VIDEO" ? (
          <video src={currentMedia.url} controls autoPlay className="max-h-[85vh] max-w-full rounded" />
        ) : (
          <img
            src={currentMedia.url}
            alt={currentMedia.caption || "Photo"}
            className="max-h-[88vh] max-w-full object-contain"
          />
        )}
      </div>

      {/* Live Reactions & Comments Sidebar */}
      <aside className="fb-card flex h-[45vh] w-full flex-col rounded-none border-l border-[var(--fb-divider)] lg:h-full lg:w-[380px]">
        <div className="flex items-center gap-3 border-b border-[var(--fb-divider)] p-4">
          <img
            src={lightboxPost.authorAvatar}
            alt={lightboxPost.authorName}
            className="h-10 w-10 rounded-full object-cover"
          />
          <div>
            <div className="text-sm font-bold">{lightboxPost.authorName}</div>
            <div className="text-xs text-[var(--fb-text-secondary)]">
              Photo {currentIndex + 1} of {lightboxPost.media.length}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
          {currentMedia.caption && (
            <p className="font-medium text-[var(--fb-text)]">{currentMedia.caption}</p>
          )}
          <p className="text-[var(--fb-text-secondary)]">{lightboxPost.content}</p>

          <div className="flex items-center justify-between border-y border-[var(--fb-divider)] py-2">
            <TopReactionBadges reactions={lightboxPost.reactions} />
            <span className="text-xs text-[var(--fb-text-secondary)]">
              {lightboxPost.comments.length} comments
            </span>
          </div>

          <div
            className="relative flex items-center gap-2 border-b border-[var(--fb-divider)] pb-2"
            onMouseLeave={() => setShowDock(false)}
          >
            <ReactionDock
              visible={showDock}
              onSelect={(type: ReactionType) => {
                setShowDock(false);
                void mutateApi("/api/posts", {
                  action: "react_post",
                  postId: lightboxPost.id,
                  reactionType: type,
                });
              }}
            />
            <button
              type="button"
              onMouseEnter={() => setShowDock(true)}
              onClick={() =>
                void mutateApi("/api/posts", {
                  action: "react_post",
                  postId: lightboxPost.id,
                  reactionType: viewerReaction ?? "LIKE",
                })
              }
              className="fb-hover flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 font-semibold"
              style={{ color: viewerReaction ? reactionMeta.color : undefined }}
            >
              {viewerReaction ? reactionMeta.emoji : <ThumbsUp className="h-4 w-4" />}
              <span>{viewerReaction ? reactionMeta.label : "Like"}</span>
            </button>
            <span className="flex flex-1 items-center justify-center gap-1.5 text-[var(--fb-text-secondary)]">
              <MessageCircle className="h-4 w-4" /> Comment
            </span>
          </div>

          <div className="space-y-2.5">
            {lightboxPost.comments.map((c) => (
              <div key={c.id} className="flex gap-2">
                <img
                  src={c.authorAvatar}
                  alt={c.authorName}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <div className="fb-input rounded-2xl px-3 py-2 text-xs">
                  <div className="font-bold">{c.authorName}</div>
                  <div>{c.content}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!commentText.trim()) return;
            await mutateApi("/api/posts", {
              action: "add_comment",
              postId: lightboxPost.id,
              content: commentText.trim(),
            });
            setCommentText("");
          }}
          className="flex gap-2 border-t border-[var(--fb-divider)] p-3"
        >
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a comment..."
            className="fb-input flex-1 rounded-full px-3.5 py-2 text-sm outline-none"
          />
          <button
            type="submit"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#1877F2] text-white"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
