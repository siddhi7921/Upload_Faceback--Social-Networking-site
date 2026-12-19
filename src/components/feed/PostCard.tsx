"use client";

import React, { useMemo, useState } from "react";
import {
  Bell,
  BellOff,
  Bookmark,
  Check,
  Clock,
  Copy,
  Edit3,
  EyeOff,
  Flag,
  Globe,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Pin,
  Send,
  Share2,
  Sparkles,
  ThumbsUp,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";
import {
  getReactionMeta,
  ReactionDock,
  TopReactionBadges,
} from "@/components/ui/ReactionIcons";
import type { AudienceVisibility, CommentNode, PostItem, ReactionType } from "@/types/social";

function formatRelative(iso: string): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
  return `${Math.floor(diffSec / 86400)}d`;
}

function CommentBranch({
  comment,
  postId,
  depth = 0,
}: {
  comment: CommentNode;
  postId: string;
  depth?: number;
}) {
  const { mutateApi, openProfile } = useFaceback();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");

  return (
    <div className={depth > 0 ? "mt-2 ml-8 border-l-2 border-[var(--fb-divider)] pl-3" : "mt-2.5"}>
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => openProfile(comment.authorId)}
          className="cursor-pointer"
        >
          <img
            src={comment.authorAvatar}
            alt={comment.authorName}
            className="h-8 w-8 rounded-full object-cover"
          />
        </button>
        <div className="flex-1">
          <div className="fb-input inline-block max-w-full rounded-2xl px-3.5 py-2 text-[13px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => openProfile(comment.authorId)}
                className="cursor-pointer font-semibold hover:underline"
              >
                {comment.authorName}
              </button>
              {comment.authorBadge && (
                <span className="rounded bg-[#1877F2]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#1877F2]">
                  {comment.authorBadge}
                </span>
              )}
              {comment.isPinned && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-500">
                  <Pin className="h-3 w-3" /> Pinned
                </span>
              )}
            </div>
            <p className="mt-0.5 whitespace-pre-wrap">{comment.content}</p>
            {comment.mediaUrl && (
              <img
                src={comment.mediaUrl}
                alt="Comment attachment"
                className="mt-1.5 max-h-36 rounded-lg object-cover"
              />
            )}
          </div>

          <div className="mt-1 flex items-center gap-3 px-2 text-xs font-semibold text-[var(--fb-text-secondary)]">
            <span>{formatRelative(comment.createdAt)}</span>
            <button
              type="button"
              onClick={() =>
                void mutateApi("/api/posts", {
                  action: "react_comment",
                  postId,
                  commentId: comment.id,
                  reactionType: "LIKE",
                })
              }
              className={`cursor-pointer hover:underline ${
                comment.viewerReaction ? "text-[#1877F2]" : ""
              }`}
            >
              Like {comment.reactionCount > 0 ? `(${comment.reactionCount})` : ""}
            </button>
            <button
              type="button"
              onClick={() => setReplyOpen((r) => !r)}
              className="cursor-pointer hover:underline"
            >
              Reply
            </button>
            <button
              type="button"
              onClick={() =>
                void mutateApi("/api/posts", {
                  action: "pin_comment",
                  postId,
                  commentId: comment.id,
                })
              }
              className="cursor-pointer hover:underline"
            >
              {comment.isPinned ? "Unpin" : "Pin"}
            </button>
          </div>

          {replyOpen && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!replyText.trim()) return;
                await mutateApi("/api/posts", {
                  action: "add_comment",
                  postId,
                  parentCommentId: comment.id,
                  content: replyText.trim(),
                });
                setReplyText("");
                setReplyOpen(false);
              }}
              className="mt-2 flex gap-1.5"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${comment.authorName.split(" ")[0]}...`}
                className="fb-input flex-1 rounded-full px-3 py-1.5 text-xs outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-[#1877F2] px-3 text-xs font-semibold text-white"
              >
                Send
              </button>
            </form>
          )}

          {comment.replies.map((reply) => (
            <CommentBranch key={reply.id} comment={reply} postId={postId} depth={depth + 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function PostCard({ post }: { post: PostItem }) {
  const {
    data,
    mutateApi,
    openProfile,
    openLightbox,
    messageUser,
  } = useFaceback();

  const viewer = data?.viewer;
  const profiles = data?.profiles ?? [];
  const [expanded, setExpanded] = useState(false);
  const [showDock, setShowDock] = useState(false);
  const [showVotersModal, setShowVotersModal] = useState(false);
  const [showComments, setShowComments] = useState(post.comments.length > 0);
  const [commentSort, setCommentSort] = useState<"RELEVANT" | "NEWEST" | "ALL">("RELEVANT");
  const [commentText, setCommentText] = useState("");
  const [commentMediaUrl, setCommentMediaUrl] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);
  const [editAudience, setEditAudience] = useState<AudienceVisibility>(post.audience);
  const [hidden, setHidden] = useState(false);
  const [doubleTapHeart, setDoubleTapHeart] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const mentionMatch = commentText.match(/@([a-zA-Z0-9._]*)$/);
  const mentionSuggestions = useMemo(() => {
    if (!mentionMatch) return [];
    const q = mentionMatch[1].toLowerCase();
    return profiles
      .filter((p) => p.displayName.toLowerCase().includes(q))
      .slice(0, 4);
  }, [mentionMatch, profiles]);

  const sortedComments = useMemo(() => {
    const list = [...post.comments];
    if (commentSort === "NEWEST") {
      return list.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return list.sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [post.comments, commentSort]);

  if (hidden) {
    return (
      <div className="fb-card flex items-center justify-between p-4 text-sm text-[var(--fb-text-secondary)]">
        <span>Post hidden from your feed.</span>
        <button
          type="button"
          onClick={() => setHidden(false)}
          className="cursor-pointer font-semibold text-[#1877F2]"
        >
          Undo
        </button>
      </div>
    );
  }

  const viewerReaction = viewer ? post.reactions[viewer.userId] : undefined;
  const reactionMeta = getReactionMeta(viewerReaction);
  const isOwner = viewer?.userId === post.authorId;

  const isLongText = post.content.length > 260;
  const displayContent =
    isLongText && !expanded ? `${post.content.slice(0, 260)}...` : post.content;

  const renderMediaCollage = () => {
    const count = post.media.length;
    if (count === 0) return null;

    const triggerDoubleTap = () => {
      setDoubleTapHeart(true);
      setTimeout(() => setDoubleTapHeart(false), 650);
      if (!viewerReaction) {
        void mutateApi("/api/posts", {
          action: "react_post",
          postId: post.id,
          reactionType: "LIKE",
        });
      }
    };

    if (count === 1) {
      const m = post.media[0];
      return (
        <div
          className="relative mt-2 cursor-pointer overflow-hidden bg-black/5"
          onDoubleClick={triggerDoubleTap}
          onClick={() => openLightbox(post, 0)}
        >
          {m.mediaType === "VIDEO" ? (
            <video src={m.url} controls className="max-h-[480px] w-full object-cover" />
          ) : (
            <img src={m.url} alt={m.caption || "Post media"} className="max-h-[500px] w-full object-cover" />
          )}
          {doubleTapHeart && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <Heart className="h-20 w-20 animate-ping fill-[#F33E58] text-[#F33E58]" />
            </div>
          )}
        </div>
      );
    }

    const visibleMedia = post.media.slice(0, 4);
    const extraCount = count - 4;

    return (
      <div
        className={`mt-2 grid gap-1 ${
          count === 2 ? "grid-cols-2" : count === 3 ? "grid-cols-2" : "grid-cols-2"
        }`}
        onDoubleClick={triggerDoubleTap}
      >
        {visibleMedia.map((m, idx) => (
          <button
            key={m.id}
            type="button"
            onClick={() => openLightbox(post, idx)}
            className={`relative cursor-pointer overflow-hidden bg-black/10 ${
              count === 3 && idx === 0 ? "col-span-2 h-64" : "h-52"
            }`}
          >
            <img
              src={m.url}
              alt={m.caption || `Media ${idx + 1}`}
              className="h-full w-full object-cover transition-transform hover:scale-[1.02]"
            />
            {idx === 3 && extraCount > 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-2xl font-bold text-white">
                +{extraCount}
              </div>
            )}
          </button>
        ))}
      </div>
    );
  };

  return (
    <article className="fb-card relative overflow-visible">
      {post.isMemoryYearsAgo && (
        <div className="flex items-center gap-2 border-b border-[var(--fb-divider)] bg-[#1877F2]/10 px-4 py-2 text-xs font-semibold text-[#1877F2]">
          <Clock className="h-4 w-4" /> On This Day • {post.isMemoryYearsAgo} years ago
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between p-4 pb-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => openProfile(post.authorId)}
            className="cursor-pointer"
          >
            <img
              src={post.authorAvatar}
              alt={post.authorName}
              className="h-10 w-10 rounded-full object-cover"
            />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-1 text-[15px]">
              <button
                type="button"
                onClick={() => openProfile(post.authorId)}
                className="cursor-pointer font-bold hover:underline"
              >
                {post.authorName}
              </button>
              {post.feelingActivity && (
                <span className="text-[var(--fb-text-secondary)]">is {post.feelingActivity}</span>
              )}
              {post.taggedUsers.length > 0 && (
                <span className="text-[var(--fb-text-secondary)]">
                  with <strong>{post.taggedUsers.map((t) => t.name).join(", ")}</strong>
                </span>
              )}
              {post.checkInLocation && (
                <span className="inline-flex items-center gap-0.5 text-[var(--fb-text-secondary)]">
                  at <MapPin className="h-3.5 w-3.5 text-[#F3425F]" />
                  <strong>{post.checkInLocation}</strong>
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[var(--fb-text-secondary)]">
              <span>{formatRelative(post.createdAt)}</span>
              <span>•</span>
              {post.audience === "PUBLIC" ? (
                <Globe className="h-3.5 w-3.5" />
              ) : post.audience === "ONLY_ME" ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <Users className="h-3.5 w-3.5" />
              )}
              {post.groupName && <span className="font-semibold">in {post.groupName}</span>}
              {post.isPinned && <span className="text-[#1877F2] font-semibold">• Pinned</span>}
            </div>
          </div>
        </div>

        {/* ... Options Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowMenu((m) => !m)}
            className="fb-hover cursor-pointer rounded-full p-2 text-[var(--fb-text-secondary)]"
            aria-label="Post options"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>

          {showMenu && (
            <div className="fb-card absolute top-10 right-0 z-30 w-56 p-1.5 text-sm shadow-xl">
              <button
                type="button"
                onClick={() => {
                  void mutateApi("/api/posts", { action: "toggle_save", postId: post.id });
                  setShowMenu(false);
                }}
                className="fb-hover flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left"
              >
                <Bookmark className="h-4 w-4" />
                <span>{post.isSaved ? "Unsave post" : "Save post"}</span>
              </button>

              {isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(true);
                    setShowMenu(false);
                  }}
                  className="fb-hover flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>Edit post &amp; audience</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  void mutateApi("/api/posts", {
                    action: "toggle_notifications",
                    postId: post.id,
                  });
                  setShowMenu(false);
                }}
                className="fb-hover flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left"
              >
                {post.notificationsOn ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                <span>
                  {post.notificationsOn ? "Turn off notifications" : "Turn on notifications"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHidden(true);
                  setShowMenu(false);
                }}
                className="fb-hover flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left"
              >
                <EyeOff className="h-4 w-4" />
                <span>Hide post</span>
              </button>

              {isOwner ? (
                <button
                  type="button"
                  onClick={() => {
                    void mutateApi("/api/posts", { action: "delete_post", postId: post.id });
                    setShowMenu(false);
                  }}
                  className="fb-hover flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete post</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowMenu(false)}
                  className="fb-hover flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left"
                >
                  <Flag className="h-4 w-4" />
                  <span>Report post</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      {editing ? (
        <div className="space-y-2 px-4 py-2">
          <textarea
            rows={3}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="fb-input w-full rounded-lg p-2.5 text-sm outline-none"
          />
          <div className="flex items-center justify-between gap-2">
            <select
              value={editAudience}
              onChange={(e) => setEditAudience(e.target.value as AudienceVisibility)}
              className="fb-input rounded px-2 py-1 text-xs outline-none"
            >
              <option value="PUBLIC">Public</option>
              <option value="FRIENDS">Friends</option>
              <option value="ONLY_ME">Only me</option>
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="fb-input cursor-pointer rounded px-3 py-1 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await mutateApi("/api/posts", {
                    action: "edit_post",
                    postId: post.id,
                    content: editText,
                    audience: editAudience,
                  });
                  setEditing(false);
                }}
                className="cursor-pointer rounded bg-[#1877F2] px-3 py-1 text-xs font-semibold text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {post.lifeEvent && (
            <div className="mx-4 my-2 flex flex-col items-center rounded-xl border border-[var(--fb-divider)] bg-[#1877F2]/10 p-5 text-center">
              <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#1877F2] text-white">
                <Sparkles className="h-6 w-6" />
              </span>
              <div className="text-xs font-semibold uppercase text-[#1877F2]">Life Event</div>
              <div className="mt-1 text-lg font-bold">{post.lifeEvent.title}</div>
            </div>
          )}

          {post.content && (
            <div
              className={
                post.backgroundPreset
                  ? "mx-0 flex min-h-[190px] items-center justify-center px-6 py-8 text-center text-xl font-bold text-white"
                  : "px-4 py-1 text-[15px] leading-relaxed"
              }
              style={post.backgroundPreset ? { background: post.backgroundPreset } : undefined}
            >
              <p className="whitespace-pre-wrap">{displayContent}</p>
              {isLongText && !expanded && (
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="mt-1 cursor-pointer font-semibold text-[#1877F2] hover:underline"
                >
                  See more
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Media Collage */}
      {renderMediaCollage()}

      {/* Link Preview */}
      {post.linkPreview && (
        <a
          href={post.linkPreview.url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 block border-y border-[var(--fb-divider)] bg-[var(--fb-input)] transition-opacity hover:opacity-95"
        >
          {post.linkPreview.image && (
            <img
              src={post.linkPreview.image}
              alt={post.linkPreview.title}
              className="h-52 w-full object-cover"
            />
          )}
          <div className="p-3">
            <div className="text-[11px] uppercase text-[var(--fb-text-secondary)]">
              {post.linkPreview.url}
            </div>
            <div className="font-bold">{post.linkPreview.title}</div>
            <div className="text-xs text-[var(--fb-text-secondary)]">
              {post.linkPreview.description}
            </div>
          </div>
        </a>
      )}

      {/* Interactive Poll */}
      {post.poll && (
        <div className="mx-4 my-2 space-y-2 rounded-xl border border-[var(--fb-divider)] p-3">
          <div className="text-sm font-bold">{post.poll.question}</div>
          {(() => {
            const totalVotes = post.poll.options.reduce(
              (s, o) => s + o.voterIds.length,
              0
            );
            return post.poll.options.map((opt) => {
              const pct = totalVotes > 0 ? Math.round((opt.voterIds.length / totalVotes) * 100) : 0;
              const voted = viewer ? opt.voterIds.includes(viewer.userId) : false;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    void mutateApi("/api/posts", {
                      action: "vote_poll",
                      postId: post.id,
                      optionId: opt.id,
                    })
                  }
                  className={`relative w-full cursor-pointer overflow-hidden rounded-lg border px-3 py-2 text-left text-sm ${
                    voted ? "border-[#1877F2] font-semibold" : "border-[var(--fb-divider)]"
                  }`}
                >
                  <div
                    className="absolute inset-y-0 left-0 bg-[#1877F2]/15"
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      {voted && <Check className="h-4 w-4 text-[#1877F2]" />}
                      {opt.label}
                    </span>
                    <span className="text-xs text-[var(--fb-text-secondary)]">
                      {pct}% ({opt.voterIds.length})
                    </span>
                  </div>
                </button>
              );
            });
          })()}
        </div>
      )}

      {/* Shared Nested Post */}
      {post.sharedPost && (
        <div className="mx-4 my-2 rounded-xl border border-[var(--fb-divider)] p-3 text-sm">
          <div className="mb-1 flex items-center gap-2 font-bold">
            <img
              src={post.sharedPost.authorAvatar}
              alt={post.sharedPost.authorName}
              className="h-6 w-6 rounded-full object-cover"
            />
            <span>{post.sharedPost.authorName}</span>
          </div>
          <p className="text-xs text-[var(--fb-text-secondary)]">{post.sharedPost.content}</p>
        </div>
      )}

      {/* Stats Summary */}
      <div className="mx-4 flex items-center justify-between border-b border-[var(--fb-divider)] py-2.5 text-[13px] text-[var(--fb-text-secondary)]">
        <TopReactionBadges
          reactions={post.reactions}
          onClickSummary={() => setShowVotersModal(true)}
        />
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setShowComments((c) => !c)}
            className="cursor-pointer hover:underline"
          >
            {post.comments.length} comments
          </button>
          <span>{post.shareCount} shares</span>
        </div>
      </div>

      {/* Action Bar */}
      <div className="relative mx-2 grid grid-cols-3 py-1 text-sm font-semibold text-[var(--fb-text-secondary)]">
        <div
          className="relative"
          onMouseEnter={() => setShowDock(true)}
          onMouseLeave={() => setShowDock(false)}
        >
          <ReactionDock
            visible={showDock}
            onSelect={(type: ReactionType) => {
              setShowDock(false);
              void mutateApi("/api/posts", {
                action: "react_post",
                postId: post.id,
                reactionType: type,
              });
            }}
          />
          <button
            type="button"
            onClick={() =>
              void mutateApi("/api/posts", {
                action: "react_post",
                postId: post.id,
                reactionType: viewerReaction ?? "LIKE",
              })
            }
            className="fb-hover flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg py-2"
            style={{ color: viewerReaction ? reactionMeta.color : undefined }}
          >
            {viewerReaction ? (
              <span className="text-lg leading-none">{reactionMeta.emoji}</span>
            ) : (
              <ThumbsUp className="h-5 w-5" />
            )}
            <span>{viewerReaction ? reactionMeta.label : "Like"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowComments((c) => !c)}
          className="fb-hover flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2"
        >
          <MessageCircle className="h-5 w-5" />
          <span>Comment</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowShareMenu((s) => !s)}
            className="fb-hover flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg py-2"
          >
            <Share2 className="h-5 w-5" />
            <span>Share</span>
          </button>

          {showShareMenu && (
            <div className="fb-card absolute right-0 bottom-11 z-30 w-56 p-1.5 text-sm shadow-xl">
              <button
                type="button"
                onClick={() => {
                  void mutateApi("/api/posts", {
                    action: "share_post",
                    postId: post.id,
                    shareTarget: "FEED",
                  });
                  setShowShareMenu(false);
                }}
                className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left"
              >
                <Share2 className="h-4 w-4" /> Share now to Feed
              </button>
              <button
                type="button"
                onClick={() => {
                  void mutateApi("/api/posts", {
                    action: "share_post",
                    postId: post.id,
                    shareTarget: "STORY",
                  });
                  setShowShareMenu(false);
                }}
                className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left"
              >
                <Sparkles className="h-4 w-4" /> Share to Story
              </button>
              <button
                type="button"
                onClick={() => {
                  const firstPeer = profiles.find((p) => p.userId !== viewer?.userId);
                  if (firstPeer) {
                    void messageUser(
                      firstPeer.userId,
                      `Check out this post from ${post.authorName}: ${post.content.slice(0, 70)}`
                    );
                  }
                  setShowShareMenu(false);
                }}
                className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left"
              >
                <Send className="h-4 w-4" /> Send in Messenger
              </button>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(
                    `${window.location.origin}/?post=${post.id}`
                  );
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 1800);
                  setShowShareMenu(false);
                }}
                className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left"
              >
                <Copy className="h-4 w-4" /> {copiedLink ? "Copied!" : "Copy link"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Nested Comments Engine */}
      {showComments && (
        <div className="border-t border-[var(--fb-divider)] px-4 py-3">
          <div className="mb-2 flex items-center justify-between text-xs text-[var(--fb-text-secondary)]">
            <span>Comments</span>
            <select
              value={commentSort}
              onChange={(e) =>
                setCommentSort(e.target.value as "RELEVANT" | "NEWEST" | "ALL")
              }
              className="bg-transparent font-semibold outline-none"
            >
              <option value="RELEVANT">Most relevant</option>
              <option value="NEWEST">Newest</option>
              <option value="ALL">All comments</option>
            </select>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!commentText.trim() && !commentMediaUrl.trim()) return;
              await mutateApi("/api/posts", {
                action: "add_comment",
                postId: post.id,
                content: commentText.trim(),
                commentMediaUrl: commentMediaUrl.trim() || undefined,
              });
              setCommentText("");
              setCommentMediaUrl("");
            }}
            className="relative flex items-center gap-2"
          >
            <img
              src={viewer?.avatarUrl || "/images/profile-pic.jpg"}
              alt="You"
              className="h-8 w-8 rounded-full object-cover"
            />
            <div className="fb-input flex flex-1 items-center gap-2 rounded-2xl px-3 py-1.5">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment... (type @ to mention)"
                className="flex-1 bg-transparent text-sm outline-none"
              />
              <input
                type="url"
                value={commentMediaUrl}
                onChange={(e) => setCommentMediaUrl(e.target.value)}
                placeholder="GIF/Image URL"
                className="hidden w-28 border-l border-[var(--fb-divider)] bg-transparent pl-2 text-xs outline-none sm:block"
              />
              <button
                type="submit"
                className="cursor-pointer text-[#1877F2]"
                aria-label="Submit comment"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>

            {mentionSuggestions.length > 0 && (
              <div className="fb-card absolute bottom-11 left-10 z-20 w-56 p-1.5 text-xs shadow-lg">
                {mentionSuggestions.map((m) => (
                  <button
                    key={m.userId}
                    type="button"
                    onClick={() =>
                      setCommentText((prev) =>
                        prev.replace(/@([a-zA-Z0-9._]*)$/, `@${m.displayName} `)
                      )
                    }
                    className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded p-1.5 text-left"
                  >
                    <img src={m.avatarUrl} alt={m.displayName} className="h-5 w-5 rounded-full" />
                    <span>{m.displayName}</span>
                  </button>
                ))}
              </div>
            )}
          </form>

          {sortedComments.map((comment) => (
            <CommentBranch key={comment.id} comment={comment} postId={post.id} />
          ))}
        </div>
      )}

      {/* Voter Breakdown Modal */}
      {showVotersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="fb-card w-full max-w-[380px] p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--fb-divider)] pb-2">
              <h4 className="font-bold">Reactions</h4>
              <button
                type="button"
                onClick={() => setShowVotersModal(false)}
                className="fb-input cursor-pointer rounded-full p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-64 space-y-2 overflow-y-auto text-sm">
              {Object.entries(post.reactions).map(([uid, rtype]) => {
                const person = profiles.find((p) => p.userId === uid);
                const meta = getReactionMeta(rtype);
                return (
                  <div key={uid} className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={person?.avatarUrl || "/images/profile-pic.jpg"}
                        alt={person?.displayName || uid}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                      <span className="font-medium">{person?.displayName || "Faceback Member"}</span>
                    </div>
                    <span className="text-lg" title={meta.label}>
                      {meta.emoji}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
